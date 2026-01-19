import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import * as controller from "./notifications.controller";

const router = Router();

/**
 * Get my notifications
 */
router.get(
  "/",
  authMiddleware,
  controller.getMyNotifications
);

/**
 * Mark notification as read
 */
router.patch(
  "/:notificationId/read",
  authMiddleware,
  controller.markAsRead
);

export default router;
