import { db } from "../../config/db";
import { likes } from "../../db/schema/likes";
import { eq, and } from "drizzle-orm";
import { rateLimit } from "../../socket/rateLimit";

export async function toggleLike(
  userId: string,
  postId: string
) {
  try {
    await rateLimit(`like:${userId}`, 60, 60);
    await db.insert(likes).values({
      userId,
      postId
    });

    return { liked: true };
  } catch (err: any) {
    console.log(err)
    if (err?.cause?.code === "23505") {
      await db
        .delete(likes)
        .where(
          and(
            eq(likes.userId, userId),
            eq(likes.postId, postId)
          )
        );

      return { liked: false };
    }

    throw err;
  }
}

export async function getPostLikes(postId: string) {
  return db
    .select({
      userId: likes.userId,
      createdAt: likes.createdAt
    })
    .from(likes)
    .where(eq(likes.postId, postId));
}
