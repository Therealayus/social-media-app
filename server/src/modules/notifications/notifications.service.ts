import { db } from "../../config/db";
import { notifications } from "../../db/schema/notifications";
import { and, eq, lt } from "drizzle-orm";
import { subDays } from "date-fns";
import { emitToUser } from "../../socket/emitter";
import { SOCKET_EVENTS } from "../../socket/events";


export async function createNotification(
    userId: string,
    actorId: string,
    type: string
) {
    const [notification] = await db
        .insert(notifications)
        .values({
            userId,
            actorId,
            type
        })
        .returning();

    // 🔔 REAL-TIME PUSH
    emitToUser(userId, SOCKET_EVENTS.NOTIFICATION_NEW, {
        id: notification.id,
        actorId,
        type,
        createdAt: notification.createdAt
    });

    return notification;
}

export async function getMyNotifications(userId: string) {
    return db.query.notifications.findMany({
        where: (n, { eq }) => eq(n.userId, userId),
        orderBy: (n, { desc }) => desc(n.createdAt)
    });
}

export async function markNotificationRead(
    notificationId: string,
    userId: string
) {
    await db
        .update(notifications)
        .set({ isRead: true })
        .where(
            and(
                eq(notifications.id, notificationId),
                eq(notifications.userId, userId)
            )
        );

    // (optional)
    emitToUser(userId, "notification:read", {
        notificationId
    });
}


export async function cleanupOldNotifications(days = 30) {
    const cutoff = subDays(new Date(), days);

    await db
        .delete(notifications)
        .where(lt(notifications.createdAt, cutoff));
}
