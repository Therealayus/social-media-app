import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import * as controller from "./feed.controller";

const router = Router();

router.get("/", authMiddleware, controller.getMyFeed);

export default router;
