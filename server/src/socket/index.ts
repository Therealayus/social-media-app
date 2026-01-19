import { Server } from "socket.io";
import http from "http";
import { createAdapter } from "@socket.io/redis-adapter";
import Redis from "ioredis";
import { socketAuth } from "./auth";
import { registerSocketHandlers } from "./handlers";

export let io: Server;

export async function initSocket(server: http.Server) {
  io = new Server(server, {
    cors: { origin: "*" },
    transports: ["websocket"]
  });

  // 🔌 Redis adapter (cluster-safe)
  const pubClient = new Redis(process.env.REDIS_URL!, {
    maxRetriesPerRequest: null
  });
  const subClient = pubClient.duplicate();

  pubClient.on("connect", () => {
    console.log("🔌 Redis socket adapter connected");
  });

  pubClient.on("error", (err) => {
    console.error("❌ Redis socket adapter error", err);
  });

  io.adapter(createAdapter(pubClient, subClient));

  // 🔐 Auth middleware
  io.use(socketAuth);

  io.on("connection", (socket) => {
    const userId = socket.data.userId;

    // 👤 One room per user
    socket.join(`user:${userId}`);

    // 🎧 Register event handlers
    registerSocketHandlers(socket);

    socket.on("disconnect", () => {
      socket.leave(`user:${userId}`);
    });
  });
}
