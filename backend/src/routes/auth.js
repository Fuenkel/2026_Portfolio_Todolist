import express from "express";
import { requireAuth } from "../middlewares/authMiddleware.js";
import {
  checkId,
  signup,
  login,
  logout,
  me,
} from "../controllers/authController.js";

const router = express.Router();

router.get("/check-id", checkId);
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", requireAuth, me);

export default router;
