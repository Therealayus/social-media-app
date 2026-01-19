import { pgTable, uuid, varchar, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users";

export const reports = pgTable("reports", {
  id: uuid("id").defaultRandom().primaryKey(),

  reporterId: uuid("reporter_id")
    .references(() => users.id)
    .notNull(),

  contentType: varchar("content_type", { length: 30 }).notNull(),
  contentId: uuid("content_id").notNull(),

  reason: varchar("reason", { length: 255 }).notNull(),
  status: varchar("status", { length: 20 }).default("pending"),

  createdAt: timestamp("created_at").defaultNow(),
});
