import { redis } from "../config/redis";

export async function detectAbuse(
  userId: string,
  action: string,
  threshold = 100
) {
  const key = `abuse:${userId}:${action}`;

  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, 300); // 5 min
  }

  if (count > threshold) {
    await redis.set(`blocked:${userId}`, "1", "EX", 3600);
    throw new Error("Account temporarily restricted");
  }
}
