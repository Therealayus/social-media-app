import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import * as controller from "./blocks.controller";

const router = Router();

router.post("/:userId", authMiddleware, controller.toggleBlock);

export default router;
