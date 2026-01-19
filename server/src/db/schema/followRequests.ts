import { pgTable, uuid, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users";

export const followRequests = pgTable("follow_requests", {
    id: uuid("id").defaultRandom().primaryKey(),
    requesterId: uuid("requester_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
    targetId: uuid("target_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull()
},
    (t) => (
        {
            uniqueRequest:
            {
                columns: [t.requesterId, t.targetId], unique: true
            }
        }

    ));
