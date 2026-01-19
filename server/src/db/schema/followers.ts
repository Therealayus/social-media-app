import { pgTable, uuid, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users";

export const followers = pgTable(
  "followers",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    followerId: uuid("follower_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),

    followingId: uuid("following_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull()
  },
  (t) => ({
    uniqueFollow: {
      columns: [t.followerId, t.followingId],
      unique: true
    }
  })
);
