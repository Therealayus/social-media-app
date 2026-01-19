import { redis } from "../config/redis";

export async function rateLimit(
  key: string,
  limit: number,
  windowSec: number
) {
  const current = await redis.incr(key);

  if (current === 1) {
    await redis.expire(key, windowSec);
  }

  if (current > limit) {
    throw new Error("Too many requests");
  }
}
