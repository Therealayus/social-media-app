import { pgTable, uuid, varchar, timestamp, primaryKey } from "drizzle-orm/pg-core";
import { posts } from "./posts";

export const hashtags = pgTable("hashtags", {
  id: uuid("id").defaultRandom().primaryKey(),
  tag: varchar("tag", { length: 50 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const postHashtags = pgTable(
  "post_hashtags",
  {
    postId: uuid("post_id")
      .references(() => posts.id)
      .notNull(),

    hashtagId: uuid("hashtag_id")
      .references(() => hashtags.id)
      .notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.postId, t.hashtagId] }),
  })
);
