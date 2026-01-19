import {
  pgTable,
  uuid,
  varchar,
  boolean,
  timestamp,
  pgEnum
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

/**
 * 🧠 Trust levels
 */
export const trustLevelEnum = pgEnum("trust_level", [
  "new",
  "normal",
  "trusted"
]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),

  username: varchar("username", { length: 50 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),

  phone: varchar("phone", { length: 20 }).unique(),

  passwordHash: varchar("password_hash", { length: 255 }).notNull(),

  bio: varchar("bio", { length: 255 }),
  avatar: varchar("avatar", { length: 512 }),

  isEmailVerified: boolean("is_email_verified").default(false).notNull(),
  isPhoneVerified: boolean("is_phone_verified").default(false).notNull(),

  verifiedBadge: boolean("verified_badge").default(false).notNull(),

  isPrivate: boolean("is_private").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),

  trustLevel: trustLevelEnum("trust_level")
    .default("new")
    .notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),

  updatedAt: timestamp("updated_at")
    .$onUpdate(() => sql`now()`)
});
