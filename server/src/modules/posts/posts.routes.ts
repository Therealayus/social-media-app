import { Router } from "express";
import * as postsController from "./posts.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

router.post("/", authMiddleware, postsController.createPost);
router.get("/feed", authMiddleware, postsController.getFeed);
router.delete("/:postId", authMiddleware, postsController.deletePost);

export default router;
