import { db } from "../../config/db";
import { commentLikes } from "../../db/schema/commentLikes";
import { comments } from "../../db/schema/comments";
import { eq, and, isNull, sql } from "drizzle-orm";
import { rateLimit } from "../../socket/rateLimit";

export async function addComment(
  userId: string,
  postId: string,
  data: {
    content: string;
    parentCommentId?: string;
  }
) {
  await rateLimit(`comment:${userId}`, 10, 60);
  const [comment] = await db
    .insert(comments)
    .values({
      userId,
      postId,
      content: data.content,
      parentCommentId: data.parentCommentId ?? null
    })
    .returning();

  return comment;
}

export async function getPostComments(postId: string) {
  return db
    .select()
    .from(comments)
    .where(
      and(
        eq(comments.postId, postId),
        isNull(comments.parentCommentId) // top-level comments
      )
    )
    .orderBy(comments.createdAt);
}

export async function getReplies(parentCommentId: string) {
  return db
    .select()
    .from(comments)
    .where(eq(comments.parentCommentId, parentCommentId))
    .orderBy(comments.createdAt);
}

export async function deleteComment(
  commentId: string,
  userId: string
) {
  await db
    .delete(comments)
    .where(
      and(
        eq(comments.id, commentId),
        eq(comments.userId, userId)
      )
    );
}

export async function updateComment(
  commentId: string,
  userId: string,
  content: string
) {
  const [updated] = await db
    .update(comments)
    .set({ content })
    .where(
      and(
        eq(comments.id, commentId),
        eq(comments.userId, userId)
      )
    )
    .returning();

  return updated;
}


export async function getCommentCount(postId: string) {
  const [{ count }] = await db
    .select({
      count: sql<number>`count(*)`
    })
    .from(comments)
    .where(eq(comments.postId, postId));

  return count;
}

export async function getThreadedComments(postId: string) {
  const rows = await db
    .select()
    .from(comments)
    .where(eq(comments.postId, postId))
    .orderBy(comments.createdAt);

  const map = new Map<string, any>();
  const roots: any[] = [];

  rows.forEach((c) => {
    map.set(c.id, { ...c, replies: [] });
  });

  rows.forEach((c) => {
    if (c.parentCommentId) {
      map.get(c.parentCommentId)?.replies.push(map.get(c.id));
    } else {
      roots.push(map.get(c.id));
    }
  });

  return roots;
}

export async function toggleCommentLike(
  userId: string,
  commentId: string
) {
  try {
    await db.insert(commentLikes).values({ userId, commentId });
    return { liked: true };
  } catch (err: any) {
    if (err?.cause?.code === "23505") {
      await db
        .delete(commentLikes)
        .where(
          and(
            eq(commentLikes.userId, userId),
            eq(commentLikes.commentId, commentId)
          )
        );
      return { liked: false };
    }
    throw err;
  }
}

export async function getCommentLikes(commentId: string) {
  return db
    .select({
      userId: commentLikes.userId,
      createdAt: commentLikes.createdAt
    })
    .from(commentLikes)
    .where(
            eq(commentLikes.commentId, commentId)
        );
}
