import { Router } from "express";
import * as usersController from "./users.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

router.get("/me", authMiddleware, usersController.getMe);
router.put("/me", authMiddleware, usersController.updateMe);

router.get("/:userId", usersController.getUserById);

export default router;
