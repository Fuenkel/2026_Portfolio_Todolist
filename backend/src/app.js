import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.js";
import todoRoutes from "./routes/todos.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser(process.env.COOKIE_SECRET));
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "harukan-todo-api-prisma7" });
});
app.use("/api/auth", authRoutes);
app.use("/api/todos", todoRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "요청한 경로를 찾을 수 없습니다." });
});

app.use((err, req, res, next) => {
  if (err.code === "P2002") {
    return res.status(409).json({ message: "이미 가입된 아이디입니다." });
  }
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error("Unhandled Error:", err);
  }
  res.status(statusCode).json({
    message:
      statusCode === 500 ? "서버 내부 오류가 발생했습니다." : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`Server Running On http://localhost:${PORT}`);
});
