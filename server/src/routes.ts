import { Router } from "express";

// Auth
import authRoutes from "./modules/auth/auth.routes";

// (Future-ready imports – already wired structurally)
import userRoutes from "./modules/users/users.routes";
import postRoutes from "./modules/posts/posts.routes";
import likesRoutes from "./modules/likes/likes.routes";
import commentsRoutes from "./modules/comments/comments.routes"; 
import followRoutes from "./modules/followers/followers.routes";
import blockRoutes from "./modules/blocks/blocks.routes";
import feedRoutes from "./modules/feed/feed.routes";
// import reportRoutes from "./modules/reports/report.routes";
// import moderationRoutes from "./modules/moderation/moderation.routes";
import notificationRoutes from "./modules/notifications/notifications.routes";

const router = Router();

/* ================= HEALTH CHECK ================= */
router.get("/health", (_req, res) => {
  res.json({ status: "OK", service: "socialmediabackend" });
});

/* ================= AUTH ================= */
router.use("/auth", authRoutes);

// /* ================= USERS ================= */
router.use("/users", userRoutes);

router.use("/likes", likesRoutes);
// /* ================= POSTS ================= */
router.use("/posts", postRoutes);

router.use("/comments", commentsRoutes);
// /* ================= FOLLOW / UNFOLLOW ================= */
router.use("/followers", followRoutes);

// /* ================= BLOCK / UNBLOCK ================= */
router.use("/blocks", blockRoutes);

// /* ================= FEED ================= */
router.use("/feed", feedRoutes);

// /* ================= REPORT & MODERATION ================= */
// router.use("/reports", reportRoutes);
// router.use("/moderation", moderationRoutes);

// /* ================= NOTIFICATIONS ================= */
router.use("/notifications", notificationRoutes);

export default router;
