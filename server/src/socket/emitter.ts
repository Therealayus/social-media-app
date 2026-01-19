import { io } from "./index";

/**
 * Emit to a single user (cluster-safe)
 */
export function emitToUser(
  userId: string,
  event: string,
  payload?: any
) {
  io.to(`user:${userId}`).emit(event, payload);
}

/**
 * Emit to multiple users (safe fanout)
 */
export function emitToUsers(
  userIds: string[],
  event: string,
  payload?: any
) {
  for (const id of userIds) {
    io.to(`user:${id}`).emit(event, payload);
  }
}

