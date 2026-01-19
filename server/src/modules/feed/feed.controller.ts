import { Request, Response } from "express";
import * as feedService from "./feed.service";

export async function getMyFeed(req: Request, res: Response) {
  const userId = req.user!.id;

  const feed = await feedService.getCachedFeed(userId);

  res.json(feed);
}
