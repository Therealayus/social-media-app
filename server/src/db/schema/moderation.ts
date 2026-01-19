import { pgTable, uuid, varchar, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users";
import { reports } from "./reports";

export const moderationActions = pgTable("moderation_actions", {
  id: uuid("id").defaultRandom().primaryKey(),

  reportId: uuid("report_id")
    .references(() => reports.id)
    .notNull(),

  moderatorId: uuid("moderator_id")
    .references(() => users.id)
    .notNull(),

  action: varchar("action", { length: 50 }).notNull(),
  notes: varchar("notes", { length: 255 }),

  createdAt: timestamp("created_at").defaultNow(),
});
