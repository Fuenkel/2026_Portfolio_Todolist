import express from "express";
import { requireAuth } from "../middlewares/authMiddleware.js";
import {
  getTodos,
  postTodo,
  patchTodo,
  removeTodo,
} from "../controllers/todoController.js";

const router = express.Router();
router.use(requireAuth);

router.get("/", getTodos);
router.post("/", postTodo);
router.patch("/:id", patchTodo);
router.delete("/:id", removeTodo);

export default router;
