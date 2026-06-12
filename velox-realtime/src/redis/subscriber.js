/**
 * Redis pub/sub subscriber
 * Django publishes events; this service forwards them to the correct Socket.io rooms.
 *
 * Plan §7 — Event Flow:
 *   Django → Redis publish → Express subscriber → Socket.io emit → Browser
 *
 * Channel naming: <domain>:<event>  e.g. "booking:created", "message:sent"
 *
 * Falls back gracefully if Redis is unavailable (dev without Redis).
 */

const Redis = require("ioredis");

const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";

/**
 * @param {import("socket.io").Server} io
 */
function startRedisSubscriber(io) {
  let sub;

  try {
    sub = new Redis(REDIS_URL, {
      lazyConnect: true,
      retryStrategy: (times) => {
        if (times > 3) {
          console.warn("[redis] Could not connect to Redis — real-time pub/sub disabled. Start Redis to enable.");
          return null; // stop retrying
        }
        return Math.min(times * 500, 2000);
      },
    });

    sub.connect().catch(() => {});
  } catch (err) {
    console.warn("[redis] Redis init error — pub/sub disabled:", err.message);
    return;
  }

  sub.on("ready", () => {
    console.log("[redis] subscriber connected");

    sub.subscribe(
      "booking:created",
      "booking:updated",
      "message:sent",
      "car:status_updated",
      "notification:push",
      (err, count) => {
        if (err) console.error("[redis] subscribe error:", err);
        else console.log(`[redis] subscribed to ${count} channels`);
      }
    );
  });

  sub.on("message", (channel, raw) => {
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      console.warn("[redis] non-JSON message on", channel);
      return;
    }

    handleEvent(io, channel, data);
  });

  sub.on("error", (err) => {
    // Suppress ECONNREFUSED noise in dev
    if (err.code !== "ECONNREFUSED") {
      console.error("[redis] error:", err.message);
    }
  });
}

/**
 * Route a Redis event to the appropriate Socket.io room(s).
 * @param {import("socket.io").Server} io
 * @param {string} channel
 * @param {object} data
 */
function handleEvent(io, channel, data) {
  switch (channel) {

    // Django published a new booking — notify staff room and the customer
    case "booking:created":
      io.to("staff").emit("new_booking", data);
      if (data.user_id) {
        io.to(`user:${data.user_id}`).emit("booking_received", data);
      }
      break;

    // Booking status changed (confirmed, cancelled, etc.)
    case "booking:updated":
      io.to("staff").emit("booking_update", data);
      if (data.user_id) {
        io.to(`user:${data.user_id}`).emit("booking_update", data);
      }
      break;

    // A chat message was persisted by Django REST API — broadcast to room
    case "message:sent":
      if (data.room_id) {
        io.to(`room:${data.room_id}`).emit("new_message", data);
      }
      break;

    // Fleet car status changed
    case "car:status_updated":
      io.to("staff").emit("car_status_update", data);
      break;

    // Generic push notification for a specific user
    case "notification:push":
      if (data.user_id) {
        io.to(`user:${data.user_id}`).emit("notification", data);
      }
      break;

    default:
      console.warn("[redis] unhandled channel:", channel);
  }
}

module.exports = { startRedisSubscriber };
