import { Request, Response } from "express";
import * as followerService from "./followers.service";
import { redis } from "../../config/redis";

/**
 * Follow / Unfollow / Request
 */
export async function followAction(req: Request, res: Response) {
    const followerId = req.user!.id;
    const { userId: targetId } = req.params;

    try {
        const result = await followerService.followAction(
            followerId,
            targetId
        );
        res.json(result);
    } catch (err: any) {
        res.status(400).json({ message: err.message });
    }
}

/**
 * Approve follow request
 */
export async function approveRequest(req: Request, res: Response) {
    const targetId = req.user!.id;
    const { requesterId } = req.params;

    const result = await followerService.approveFollowRequest(
        targetId,
        requesterId
    );

    await redis.del(`feed:${requesterId}`);
    res.json(result);
}

/**
 * Reject follow request
 */
export async function rejectRequest(req: Request, res: Response) {
    const targetId = req.user!.id;
    const { requesterId } = req.params;

    const result = await followerService.rejectFollowRequest(
        targetId,
        requesterId
    );

    res.json(result);
}

export async function getPendingCount(req: Request, res: Response) {
  const userId = req.user!.id;
  const count = await followerService.getPendingRequestCount(userId);
  res.json({ count });
}