import { Request, Response } from "express";
import * as likesService from "./likes.service";
import { redis } from "../../config/redis";

export async function toggleLike(req: Request, res: Response) {
  const userId = req.user!.id;
  const { postId } = req.params;

  const result = await likesService.toggleLike(userId, postId);
  await redis.del(`feed:${userId}`);
  res.json(result);
}

export async function getPostLikes(req: Request, res: Response) {
  const { postId } = req.params;

  const likes = await likesService.getPostLikes(postId);
  res.json(likes);
}
