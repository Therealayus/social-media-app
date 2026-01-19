import { db } from "../../config/db";
import { posts } from "../../db/schema/posts";
import { eq, desc, and } from "drizzle-orm";
import { CreatePostDTO } from "./posts.types";
import { rateLimit } from "../../socket/rateLimit";

export async function createPost(
  userId: string,
  data: CreatePostDTO
) {
  await rateLimit(`post:${userId}`, 5, 300);
  const [post] = await db
    .insert(posts)
    .values({
      userId,
      content: data.content
    })
    .returning();

  return post;
}

export async function getFeed(userId: string) {
  return db.query.posts.findMany({
    orderBy: [desc(posts.createdAt)],
    limit: 20
  });
}

export async function deletePost(
  postId: string,
  userId: string
) {
  const result = await db
    .delete(posts)
    .where(
      and(
        eq(posts.id, postId),
        eq(posts.userId, userId)
      )
    )
    .returning({ id: posts.id });

  if (result.length === 0) {
    throw new Error("Post not found or not authorized");
  }

  return result[0];
}