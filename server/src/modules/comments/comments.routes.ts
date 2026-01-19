import { Router } from "express";
import * as commentsController from "./comments.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

router.post(
  "/:postId",
  authMiddleware,
  commentsController.addComment
);

router.get(
  "/:postId",
  commentsController.getComments
);

router.post(
  "/likes/:commentId",
  authMiddleware,
  commentsController.toggleCommentLike
);

router.get("/likes/:commentId", commentsController.getCommentLikes);

router.get(
  "/thread/:postId",
  commentsController.getThreadedComments
);

router.get(
  "/count/:postId",
  commentsController.getCommentCount
);

router.get(
  "/replies/:commentId",
  commentsController.getReplies
);

router.delete(
  "/:commentId",
  authMiddleware,
  commentsController.deleteComment
);

router.put(
  "/:commentId",
  authMiddleware,
  commentsController.editComment
);



export default router;
