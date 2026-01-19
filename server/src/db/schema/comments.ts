import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users";
import { posts } from "./posts";
import { sql } from "drizzle-orm";

export const comments = pgTable("comments", {
  id: uuid("id").defaultRandom().primaryKey(),

  postId: uuid("post_id")
    .references(() => posts.id, { onDelete: "cascade" })
    .notNull(),

  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),

  parentCommentId: uuid("parent_comment_id"), // nullable (for replies)

  content: text("content").notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),

  updatedAt: timestamp("updated_at")
    .$onUpdate(() => sql`now()`)
});
