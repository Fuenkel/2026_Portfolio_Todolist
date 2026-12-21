import prisma from "../lib/prisma.js";

export const requireAuth = async (req, res, next) => {
  try {
    const lockerKey = req.signedCookies?.lockerKey || req.cookies?.lockerKey;

    if (!lockerKey) {
      return res.status(401).json({ message: "로그인이 필요합니다." });
    }

    const session = await prisma.session.findUnique({
      where: { lockerKey },
      include: {
        user: {
          select: {
            id: true,
            loginId: true,
            name: true,
            phone: true,
          },
        },
      },
    });
    if (!session) {
      return res.status(401).json({ message: "유효하지 않는 세션입니다." });
    }

    if (new Date() > new Date(session.expiresAt)) {
      await prisma.session.delete({ where: { id: session.id } });
      res.clearCookie(`lockerKey`);
      return res
        .status(401)
        .json({ message: "세션이 만료되었습니다. 다시 로그인해주세요." });
    }

    req.user = session.user;
    req.lockerKey = lockerKey;
    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    res.status(500).json({ message: "인증 확인 중 오류가 발생되었습니다." });
  }
};
