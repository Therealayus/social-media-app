import { Request, Response } from "express";
import * as blockService from "./blocks.service";
import { redis } from "../../config/redis";

export async function toggleBlock(req: Request, res: Response) {
    const blockerId = req.user!.id;
    const { userId } = req.params;

    const result = await blockService.toggleBlock(
        blockerId,
        userId
    );
    await redis.del(`feed:${userId}`);

    res.json(result);
}
