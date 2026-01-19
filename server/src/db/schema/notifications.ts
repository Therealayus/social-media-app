import { pgTable, uuid, varchar, boolean, timestamp } from "drizzle-orm/pg-core"; 
import { users } from "./users"; 

export const notifications = pgTable("notifications", 
  { 
    id: uuid("id").defaultRandom().primaryKey(), 
    userId: uuid("user_id") .references(() => users.id, { onDelete: "cascade" }) .notNull(), 
    actorId: uuid("actor_id") .references(() => users.id, { onDelete: "cascade" }) .notNull(), 
    type: varchar("type", { length: 30 }).notNull(), 
    // follow | follow_request | follow_approved 
    isRead: boolean("is_read").default(false).notNull(), 
    createdAt: timestamp("created_at").defaultNow().notNull()
   }
  );