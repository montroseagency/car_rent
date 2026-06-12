/**
 * VELOX Real-Time Service
 * Express + Socket.io — handles live chat, booking notifications, fleet updates
 * Communicates with Django API via Redis pub/sub
 */

const express    = require("express");
const http       = require("http");
const cors       = require("cors");
const { Server } = require("socket.io");
const { setupSocketHandlers } = require("./socket/handlers");
const { startRedisSubscriber }  = require("./redis/subscriber");

const PORT = process.env.PORT || 3001;
const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS || "http://localhost:3000").split(",");

// ─── Express app ──────────────────────────────────────────────────────────────

const app = express();
app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok", service: "velox-realtime" }));

// ─── HTTP server ──────────────────────────────────────────────────────────────

const server = http.createServer(app);

// ─── Socket.io ────────────────────────────────────────────────────────────────

const io = new Server(server, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Attach socket event handlers
setupSocketHandlers(io);

// ─── Redis subscriber ─────────────────────────────────────────────────────────
// Listens to Django-published events and forwards them via Socket.io

startRedisSubscriber(io);

// ─── Start ────────────────────────────────────────────────────────────────────

server.listen(PORT, () => {
  console.log(`[velox-realtime] listening on port ${PORT}`);
});

module.exports = { app, server, io };
