import type { Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { JwtPayload } from "../types/jwt";

export function socketAuth(
  socket: Socket,
  next: (err?: Error) => void
) {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Unauthorized"));
    }

    const payload = jwt.verify(
      token,
      env.JWT_SECRET
    ) as JwtPayload;

    socket.data.userId = payload.id;

    next();
  } catch {
    next(new Error("Unauthorized"));
  }
}