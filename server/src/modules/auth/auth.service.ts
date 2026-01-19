import bcrypt from "bcrypt";
import { db } from "../../config/db";
import { users } from "../../db/schema/users";
import { eq } from "drizzle-orm";
import { userSessions } from "../../db";
import { env } from "../../config/env";
import jwt from "jsonwebtoken";

export async function register({
  username,
  email,
  password
}: {
  username: string;
  email: string;
  password: string;
}) {
  try {
    const passwordHash = await bcrypt.hash(password, 10);

    const [user] = await db
      .insert(users)
      .values({
        username,
        email,
        passwordHash
      })
      .returning({
        id: users.id,
        username: users.username,
        email: users.email,
        isEmailVerified: users.isEmailVerified,
        verifiedBadge: users.verifiedBadge,
        createdAt: users.createdAt
      });

    return user;
  } catch (err: any) {
    if (err?.code === "23505") {
      if (err?.constraint?.includes("users_username")) {
        throw new Error("Username already exists");
      }
      if (err?.constraint?.includes("users_email")) {
        throw new Error("Email already exists");
      }
      if (err?.constraint?.includes("users_phone")) {
        throw new Error("Phone number already exists");
      }

      throw new Error("User already exists");
    }

    throw err;
  }
}


export async function login(email: string, password: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user) throw new Error("Invalid credentials");

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new Error("Invalid credentials");

  const accessToken = jwt.sign(
    { id: user.id, email: user.email },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const refreshToken = crypto.randomUUID();
  const refreshHash = await bcrypt.hash(refreshToken, 10);

  await db.insert(userSessions).values({
    userId: user.id,
    refreshTokenHash: refreshHash,
    expiresAt: new Date(Date.now() + 7 * 86400000),
  });

  return { accessToken, refreshToken };
}

export async function refresh(refreshToken: string) {
  const sessions = await db.select().from(userSessions);

  for (const s of sessions) {
    const match = await bcrypt.compare(refreshToken, s.refreshTokenHash);
    if (match && !s.isRevoked) {
      return jwt.sign(
        { userId: s.userId },
        env.JWT_SECRET,
        { expiresIn: "15m" }
      );
    }
  }

  throw new Error("Invalid refresh token");
}


