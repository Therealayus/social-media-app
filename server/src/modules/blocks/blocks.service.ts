import { db } from "../../config/db";
import { blocks } from "../../db/schema/blocks";
import { followers } from "../../db/schema/followers";
import { eq, and } from "drizzle-orm";

export async function toggleBlock(
  blockerId: string,
  blockedId: string
) {
  try {
    // 🔥 Block user
    await db.insert(blocks).values({ blockerId, blockedId });

    // 🔥 Remove follow relationships BOTH ways
    await db.delete(followers).where(
      and(
        eq(followers.followerId, blockerId),
        eq(followers.followingId, blockedId)
      )
    );

    await db.delete(followers).where(
      and(
        eq(followers.followerId, blockedId),
        eq(followers.followingId, blockerId)
      )
    );

    return { blocked: true };
  } catch (err: any) {
    if (err?.cause?.code === "23505") {
      // unblock
      await db
        .delete(blocks)
        .where(
          and(
            eq(blocks.blockerId, blockerId),
            eq(blocks.blockedId, blockedId)
          )
        );
      return { blocked: false };
    }
    throw err;
  }
}
