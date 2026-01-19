import { and, eq, or } from "drizzle-orm";
import { db } from "../../config/db";
import { users } from "../../db/schema/users";
import { UpdateProfileDTO } from "./users.types";
import { blocks } from "../../db";

export async function getUserById(userId: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: {
      passwordHash: false
    }
  });

  return user;
}


export async function getUserProfile(
  viewerId: string,
  profileUserId: string
) {
  // 🚫 Block check (both directions)
  const isBlocked = await db.query.blocks.findFirst({
    where: or(
      and(
        eq(blocks.blockerId, viewerId),
        eq(blocks.blockedId, profileUserId)
      ),
      and(
        eq(blocks.blockerId, profileUserId),
        eq(blocks.blockedId, viewerId)
      )
    )
  });

  if (isBlocked) {
    throw new Error("Profile not accessible");
  }

  return db.query.users.findFirst({
    where: eq(users.id, profileUserId),
    columns: {
      passwordHash: false
    }
  });
}

export async function updateMyProfile(
  userId: string,
  data: UpdateProfileDTO
) {
  const [updated] = await db
    .update(users)
    .set({
      bio: data.bio,
      avatar: data.avatar,
      phone: data.phone
    })
    .where(eq(users.id, userId))
    .returning({
      id: users.id,
      username: users.username,
      email: users.email,
      bio: users.bio,
      avatar: users.avatar,
      phone: users.phone
    });

  return updated;
}