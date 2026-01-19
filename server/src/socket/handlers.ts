import { Socket } from "socket.io";
import { SOCKET_EVENTS } from "./events";
import { rateLimit } from "./rateLimit";
import { detectAbuse } from "./abuse";

export function registerSocketHandlers(socket: Socket) {
  const userId = socket.data.userId;

  /**
   * ⚙️ CLIENT → SERVER PING
   * (client sends occasionally, NOT server)
   */
  socket.on(SOCKET_EVENTS.CLIENT_PING, (...args: any[]) => {
    const ack = args.at(-1);
    socket.data.lastActiveAt = Date.now();

    if (typeof ack === "function") {
      ack({ pong: true, ts: Date.now() });
    }
  });

  /**
   * 🚫 CANCEL FOLLOW REQUEST
   */
  socket.on(SOCKET_EVENTS.FOLLOW_CANCEL, async (...args: any[]) => {
    const ack = args.at(-1);

    try {
      const limits =
        socket.data.deviceType === "mobile" ? 5 : 20;

      await rateLimit(
        `socket:follow:${userId}`,
        limits,
        60
      );

      await detectAbuse(userId, "follow");

      if (typeof ack === "function") {
        ack({ ok: true });
      }
    } catch {
      if (typeof ack === "function") {
        ack({ ok: false, error: "blocked" });
      }
    }
  });
}
