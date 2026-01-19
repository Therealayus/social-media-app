import { Router } from "express";
import * as likesController from "./likes.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

router.post("/:postId", authMiddleware, likesController.toggleLike);
router.get("/:postId", likesController.getPostLikes);

export default router;
