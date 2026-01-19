import { db } from "../../config/db";
import { followers } from "../../db/schema/followers";
import { followRequests } from "../../db/schema/followRequests";
import { blocks } from "../../db/schema/blocks";
import { users } from "../../db/schema/users";
import { notifications } from "../../db";
import { and, eq, or, sql } from "drizzle-orm";
import { redis } from "../../config/redis";
import { createNotification } from "../notifications/notifications.service";
import { rateLimit } from "../../socket/rateLimit";
import { detectAbuse } from "../../socket/abuse";
import { emitToUser } from "../../socket/emitter";
import { SOCKET_EVENTS } from "../../socket/events";

/**
 * Follow / Unfollow / Request / Cancel
 */
export async function followAction(
  followerId: string,
  targetId: string
) {
  /* 🛡️ PROTECTION LAYER */
  const follower = await db.query.users.findFirst({
    where: eq(users.id, followerId),
    columns: { trustLevel: true }
  });

  if (!follower) throw new Error("User not found");

  const FOLLOW_LIMITS = {
    new: 5,
    normal: 20,
    trusted: 100
  } as const;

  const trust =
    follower.trustLevel in FOLLOW_LIMITS
      ? follower.trustLevel
      : "new";

  await rateLimit(`follow:${followerId}`, FOLLOW_LIMITS[trust], 60);
  await detectAbuse(followerId, "follow");

  if (followerId === targetId) {
    throw new Error("You cannot follow yourself");
  }

  /* 🚫 BLOCK CHECK */
  const isBlocked = await db.query.blocks.findFirst({
    where: or(
      and(
        eq(blocks.blockerId, followerId),
        eq(blocks.blockedId, targetId)
      ),
      and(
        eq(blocks.blockerId, targetId),
        eq(blocks.blockedId, followerId)
      )
    )
  });

  if (isBlocked) {
    throw new Error("You cannot follow this user");
  }

  /* 🔍 TARGET USER */
  const targetUser = await db.query.users.findFirst({
    where: eq(users.id, targetId),
    columns: { isPrivate: true }
  });

  if (!targetUser) {
    throw new Error("User not found");
  }

  /* 🔁 1. UNFOLLOW */
  const alreadyFollowing = await db.query.followers.findFirst({
    where: and(
      eq(followers.followerId, followerId),
      eq(followers.followingId, targetId)
    )
  });

  if (alreadyFollowing) {
    await db
      .delete(followers)
      .where(
        and(
          eq(followers.followerId, followerId),
          eq(followers.followingId, targetId)
        )
      );

    await redis.del(`feed:${followerId}`);

    emitToUser(targetId, SOCKET_EVENTS.FOLLOW_CANCEL, {
      by: followerId
    });

    return { following: false };
  }

  /* 🔁 2. CANCEL EXISTING REQUEST */
  const [existingRequest] = await db
    .select()
    .from(followRequests)
    .where(
      and(
        eq(followRequests.requesterId, followerId),
        eq(followRequests.targetId, targetId)
      )
    )
    .limit(1);

  if (existingRequest) {
    await cancelFollowRequest(followerId, targetId);

    emitToUser(targetId, SOCKET_EVENTS.FOLLOW_CANCEL, {
      by: followerId
    });

    return { requested: false };
  }

  /* 🔒 3. PRIVATE ACCOUNT → REQUEST */
  if (targetUser.isPrivate) {
    try {
      await db.insert(followRequests).values({
        requesterId: followerId,
        targetId
      });

      await createNotification(
        targetId,
        followerId,
        "follow_request"
      );

      emitToUser(targetId, SOCKET_EVENTS.FOLLOW_REQUEST, {
        from: followerId
      });
    } catch (err: any) {
      if (err?.cause?.code !== "23505") {
        throw err;
      }
    }

    return { requested: true };
  }

  /* ✅ 4. PUBLIC ACCOUNT → FOLLOW */
  await db.insert(followers).values({
    followerId,
    followingId: targetId
  });

  await redis.del(`feed:${followerId}`);
  await createNotification(targetId, followerId, "follow");

  emitToUser(targetId, SOCKET_EVENTS.FOLLOW_APPROVED, {
    from: followerId
  });

  emitToUser(followerId, SOCKET_EVENTS.FEED_INVALIDATE);
  emitToUser(targetId, SOCKET_EVENTS.FEED_INVALIDATE);

  return { following: true };
}

/**
 * Approve follow request
 */
export async function approveFollowRequest(
  targetId: string,
  requesterId: string
) {
  await db.transaction(async (tx) => {
    await tx
      .delete(followRequests)
      .where(
        and(
          eq(followRequests.requesterId, requesterId),
          eq(followRequests.targetId, targetId)
        )
      );

    await tx.insert(followers).values({
      followerId: requesterId,
      followingId: targetId
    });
  });

  await createNotification(
    requesterId,
    targetId,
    "follow_approved"
  );

  emitToUser(requesterId, SOCKET_EVENTS.FOLLOW_APPROVED, {
    by: targetId
  });

  emitToUser(requesterId, SOCKET_EVENTS.FEED_INVALIDATE);

  return { approved: true };
}

/**
 * Reject follow request
 */
export async function rejectFollowRequest(
  targetId: string,
  requesterId: string
) {
  await db
    .delete(followRequests)
    .where(
      and(
        eq(followRequests.requesterId, requesterId),
        eq(followRequests.targetId, targetId)
      )
    );

  emitToUser(requesterId, SOCKET_EVENTS.FOLLOW_REJECTED, {
    by: targetId
  });

  return { rejected: true };
}

/**
 * Cancel follow request (self)
 */
export async function cancelFollowRequest(
  requesterId: string,
  targetId: string
) {
  await db.transaction(async (tx) => {
    const result = await tx
      .delete(followRequests)
      .where(
        and(
          eq(followRequests.requesterId, requesterId),
          eq(followRequests.targetId, targetId)
        )
      )
      .returning({ id: followRequests.id });

    if (result.length === 0) {
      throw new Error("Follow request not found");
    }

    await tx
      .delete(notifications)
      .where(
        and(
          eq(notifications.userId, targetId),
          eq(notifications.actorId, requesterId),
          eq(notifications.type, "follow_request")
        )
      );
  });

  return { requested: false };
}

/**
 * Pending follow requests count
 */
export async function getPendingRequestCount(userId: string) {
  const [{ count }] = await db
    .select({
      count: sql<number>`count(*)`
    })
    .from(followRequests)
    .where(eq(followRequests.targetId, userId));

  return count;
}
