import { Request, Response } from "express";
import * as usersService from "./users.service";

export async function getMe(req: Request, res: Response) {
  const userId = req.user!.id;
  const user = await usersService.getUserProfile(userId, userId);

  res.json(user);
}

export async function getUserById(req: Request, res: Response) {
  const viewerId = req.user!.id; // 👈 who is viewing
  const { userId: profileUserId } = req.params;

  try {
    const user = await usersService.getUserProfile(
      viewerId,
      profileUserId
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err: any) {
    if (err.message === "Profile not accessible") {
      return res.status(403).json({
        message: "You cannot view this profile"
      });
    }

    throw err;
  }
}

export async function updateMe(req: Request, res: Response) {
  const userId = req.user!.id;

  const updated = await usersService.updateMyProfile(
    userId,
    req.body
  );

  res.json(updated);
}
