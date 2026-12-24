import * as authService from "../services/authService.js";

const COOKIE_OPTIONS = {
  httpOnly: true,
  signed: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 1000 * 60 * 60 * 24 * 7, //정책적으로 변경이 필요한 요소
};

export const checkId = async (req, res, next) => {
  try {
    const result = await authService.checkIdAvailability(req.query.loginId);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const signup = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body ?? {});
    res.status(201).json({ message: "회원가입이 완료되었습니다.", user });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { lockerKey, user } =
      await authService.authenticateAndCreateLockerKey(req.body);
    res.cookie("lockerKey", lockerKey, COOKIE_OPTIONS);
    res.status(200).json({ message: "로그인 성공", user });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    const lockerKey = req.signedCookies?.lockerKey || req.cookies?.lockerKey;
    await authService.revokeLockerKey(lockerKey);
    res.clearCookie("lockerKey", {
      httpOnly: true,
      signed: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    res.status(200).json({ message: "로그아웃되었습니다." });
  } catch (err) {
    next(err);
  }
};

export const me = (req, res) => {
  res.status(200).json({ user: req.user });
};
