import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import * as controller from "./followers.controller";

const router = Router();

/**
 * Follow / Unfollow / Request follow
 */
router.post(
  "/:userId",
  authMiddleware,
  controller.followAction
);

/**
 * Approve follow request
 */
router.post(
  "/requests/:requesterId/approve",
  authMiddleware,
  controller.approveRequest
);

/**
 * Reject follow request
 */
router.post(
  "/requests/:requesterId/reject",
  authMiddleware,
  controller.rejectRequest
);

router.get(
  "/requests/count",
  authMiddleware,
  controller.getPendingCount
);

export default router;
