/**
 * Socket.io event handlers
 * All events listed in plan §7.1 are implemented here.
 */

const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "django-insecure-velox-dev-key-change-in-production-xxxxxxxxxxxxxxxxxxxx";

/**
 * Authenticate the socket connection via JWT passed in handshake.auth.token
 * or handshake.query.token (for clients that cannot set auth headers).
 */
function authenticateSocket(socket, next) {
  const token =
    socket.handshake.auth?.token ||
    socket.handshake.query?.token;

  if (!token) {
    return next(new Error("Authentication required — provide token in handshake.auth.token"));
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    socket.user = {
      id:   payload.user_id,
      role: payload.role || "customer",
    };
    next();
  } catch (err) {
    next(new Error("Invalid or expired token"));
  }
}

/**
 * @param {import("socket.io").Server} io
 */
function setupSocketHandlers(io) {
  // Apply JWT middleware to all connections
  io.use(authenticateSocket);

  io.on("connection", (socket) => {
    const { id: userId, role } = socket.user;
    console.log(`[socket] connected  user=${userId}  role=${role}  sid=${socket.id}`);

    // ── Auto-join personal room so targeted events are easy ──────────────────
    socket.join(`user:${userId}`);

    // Admin/manager/agent join staff room for broadcast events
    if (["admin", "manager", "agent"].includes(role)) {
      socket.join("staff");
    }

    // ── UC-401 / UC-402: Join a chat room ─────────────────────────────────────
    socket.on("join_room", ({ room_id }) => {
      if (!room_id) return;
      socket.join(`room:${room_id}`);
      console.log(`[socket] join_room  user=${userId}  room=${room_id}`);
    });

    // ── UC-401: Leave a chat room ─────────────────────────────────────────────
    socket.on("leave_room", ({ room_id }) => {
      socket.leave(`room:${room_id}`);
    });

    // ── UC-402: Send a message ────────────────────────────────────────────────
    // The message is persisted by the Django REST API.
    // This event just broadcasts the already-saved message payload in real time.
    socket.on("send_message", (data) => {
      const { room_id, message } = data;
      if (!room_id || !message) return;

      // Broadcast to everyone else in the room (sender sees it via own emit)
      socket.to(`room:${room_id}`).emit("new_message", {
        room_id,
        message: {
          ...message,
          sender_id: userId,
        },
      });
    });

    // ── UC-403: Typing indicator ──────────────────────────────────────────────
    socket.on("typing", ({ room_id, is_typing }) => {
      socket.to(`room:${room_id}`).emit("typing", {
        room_id,
        user_id: userId,
        is_typing: Boolean(is_typing),
      });
    });

    // ── UC-403: Read receipts ─────────────────────────────────────────────────
    socket.on("mark_read", ({ room_id, message_ids }) => {
      socket.to(`room:${room_id}`).emit("messages_read", {
        room_id,
        message_ids,
        read_by: userId,
      });
    });

    // ── Disconnect ────────────────────────────────────────────────────────────
    socket.on("disconnect", (reason) => {
      console.log(`[socket] disconnected  user=${userId}  reason=${reason}`);
      // Notify chat rooms that user went offline
      io.to("staff").emit("user_offline", { user_id: userId });
    });
  });
}

module.exports = { setupSocketHandlers };
