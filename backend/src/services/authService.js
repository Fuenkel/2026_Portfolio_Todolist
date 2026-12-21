import crypto from "crypto";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma.js";
import { HttpError } from "../utils/httpError.js";
import {
  assertValidSignupInput,
  assertValidLoginInput,
} from "../validators/authValidator.js";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7일

export const checkIdAvailability = async (rawLoginId) => {
  const loginId = rawLoginId?.trim();
  if (!loginId) {
    throw new HttpError(400, "아이디(또는 이메일)를 입력해 주세요.");
  }

  const existingUser = await prisma.user.findUnique({
    where: { loginId },
    select: { id: true },
  });

  return existingUser
    ? { available: false, message: "이미 사용 중인 아이디입니다." }
    : { available: true, message: "사용 가능한 아이디입니다." };
};

export const registerUser = async ({ loginId, password, name, phone }) => {
  assertValidSignupInput({ loginId, password, name });

  const normalizedId = loginId.trim();
  const existingUser = await prisma.user.findUnique({
    where: { loginId: normalizedId },
    select: { id: true },
  });

  if (existingUser) {
    throw new HttpError(409, "이미 가입된 아이디입니다.");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  return prisma.user.create({
    data: {
      loginId: normalizedId,
      password: hashedPassword,
      name: name.trim(),
      phone: phone?.trim() || null,
    },
    select: {
      id: true,
      loginId: true,
      name: true,
      phone: true,
      createdAt: true,
    },
  });
};

export const authenticateAndCreateLockerKey = async ({ loginId, password }) => {
  assertValidLoginInput({ loginId, password });

  const user = await prisma.user.findUnique({
    where: { loginId: loginId.trim() },
  });

  if (!user) {
    throw new HttpError(401, "아이디 또는 비밀번호가 일치하지 않습니다.");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new HttpError(401, "아이디 또는 비밀번호가 일치하지 않습니다.");
  }

  const lockerKey = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.session.create({
    data: {
      lockerKey,
      userId: user.id,
      expiresAt,
    },
  });

  return {
    lockerKey,
    user: {
      id: user.id,
      loginId: user.loginId,
      name: user.name,
      phone: user.phone,
    },
  };
};

export const revokeLockerKey = async (lockerKey) => {
  if (!lockerKey) return;
  await prisma.session.deleteMany({
    where: { lockerKey },
  });
};
