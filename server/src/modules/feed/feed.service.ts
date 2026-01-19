import { db } from "../../config/db";
import { redis } from "../../config/redis";
import { sql } from "drizzle-orm";

export async function getRankedFeed(userId: string) {
  const result = await db.execute(sql`
    SELECT
      p.id,
      p.user_id,
      p.content,
      p.created_at,
      COUNT(DISTINCT l.id) AS likes,
      COUNT(DISTINCT c.id) AS comments,
      (COUNT(DISTINCT l.id) * 2 + COUNT(DISTINCT c.id)) AS score
    FROM posts p
    JOIN followers f ON f.following_id = p.user_id
    LEFT JOIN likes l ON l.post_id = p.id
    LEFT JOIN comments c ON c.post_id = p.id
    WHERE f.follower_id = ${userId}
      AND p.user_id NOT IN (
        SELECT blocked_id FROM blocks WHERE blocker_id = ${userId}
        UNION
        SELECT blocker_id FROM blocks WHERE blocked_id = ${userId}
      )
    GROUP BY p.id
    ORDER BY score DESC, p.created_at DESC
    LIMIT 50
  `);

  return result;
}

export async function getCachedFeed(userId: string) {
  const key = `feed:${userId}`;

  const cached = await redis.get(key);
  if (cached) {
    return JSON.parse(cached);
  }

  const feed = await getRankedFeed(userId);

  await redis.setex(key, 30, JSON.stringify(feed));

  return feed;
}
