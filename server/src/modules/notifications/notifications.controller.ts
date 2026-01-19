import { Request, Response } from "express";
import * as notificationService from "./notifications.service";

/**
 * Get my notifications
 */
export async function getMyNotifications(
  req: Request,
  res: Response
) {
  const userId = req.user!.id;

  const notifications =
    await notificationService.getMyNotifications(userId);

  res.json(notifications);
}

/**
 * Mark notification as read
 */
export async function markAsRead(
  req: Request,
  res: Response
) {
  const userId = req.user!.id;
  const { notificationId } = req.params;

  await notificationService.markNotificationRead(
    notificationId,
    userId
  );

  res.json({ success: true });
}
