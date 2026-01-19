import { Request, Response } from "express";
import * as postsService from "./posts.service";
import { redis } from "../../config/redis";

export async function createPost(req: Request, res: Response) {
  const userId = req.user!.id;
  const post = await postsService.createPost(userId, req.body);
  await redis.del(`feed:${userId}`);
  res.status(201).json(post);
}

export async function getFeed(req: Request, res: Response) {
  const userId = req.user!.id;
  const posts = await postsService.getFeed(userId);
  res.json(posts);
}

export async function deletePost(req: Request, res: Response) {
  const userId = req.user!.id;
  const { postId } = req.params;

  try {
    await postsService.deletePost(postId, userId);
    await redis.del(`feed:${userId}`);
    res.status(204).send();
  } catch (err: any) {
    res.status(403).json({ message: err.message });
  }
}