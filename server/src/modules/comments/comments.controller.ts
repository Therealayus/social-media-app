import { Request, Response } from "express";
import * as commentsService from "./comments.service";
import { redis } from "../../config/redis";

export async function addComment(req: Request, res: Response) {
  const userId = req.user!.id;
  const { postId } = req.params;
  const { content, parentCommentId } = req.body;
  const comment = await commentsService.addComment(
    userId,
    postId,
    { content, parentCommentId }
  );
  await redis.del(`feed:${userId}`);
  res.status(201).json(comment);
}
export async function getComments(req: Request, res: Response) {
  const { postId } = req.params;
  const comments = await commentsService.getPostComments(postId);
  res.json(comments);
}

export async function getReplies(req: Request, res: Response) {
  const { commentId } = req.params;
  const replies = await commentsService.getReplies(commentId);
  res.json(replies);
}

export async function deleteComment(req: Request, res: Response) {
  const userId = req.user!.id;
  const { commentId } = req.params;

  await commentsService.deleteComment(commentId, userId);
  await redis.del(`feed:${userId}`);
  res.status(204).send();
}

export async function editComment(req: Request, res: Response) {
  const userId = req.user!.id;
  const { commentId } = req.params;
  const { content } = req.body;

  const comment = await commentsService.updateComment(
    commentId,
    userId,
    content
  );

  await redis.del(`feed:${userId}`);
  res.json(comment);
}

export async function toggleCommentLike(req: Request, res: Response) {
  const userId = req.user!.id;
  const { commentId } = req.params;
  await redis.del(`feed:${userId}`);

  const result = await commentsService.toggleCommentLike(userId, commentId);
  res.json(result);
}

export async function getThreadedComments(req: Request, res: Response) {
  const { postId } = req.params;
  const tree = await commentsService.getThreadedComments(postId);
  res.json(tree);
}

export async function getCommentCount(req: Request, res: Response) {
  const { postId } = req.params;
  const comments = await commentsService.getCommentCount(postId);
  res.json(comments);
}

export async function getCommentLikes(req: Request, res: Response) {
  const { commentId } = req.params;

  const likes = await commentsService.getCommentLikes(commentId);
  res.json(likes);
}