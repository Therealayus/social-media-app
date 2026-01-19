import { Request, Response } from "express";
import * as authService from "./auth.service";

export async function registerUser(req: Request, res: Response) {
  try {
    const user = await authService.register(req.body);
    res.status(201).json(user);
  } catch (err: any) {
    res.status(400).json({
      message: err.message || "Registration failed"
    });
  }
}

export async function loginUser(req: Request, res: Response) {
  const tokens = await authService.login(req.body.email, req.body.password);
  res.json(tokens);
}

export async function refreshToken(req: Request, res: Response) {
  const token = await authService.refresh(req.body.refreshToken);
  res.json({ accessToken: token });
}
