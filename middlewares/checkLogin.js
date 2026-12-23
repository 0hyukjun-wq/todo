import jwt from "jsonwebtoken";

const JWT_SECRET = "my-secret-key";

export function checkLogin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({
      data: null,
      meta: { message: "로그인이 필요합니다.", success: false },
    });
  }

  const token = authHeader.split("")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({
      data: null,
      meta: { message: "유효하지 않은 토큰입니다.", success: false },
    });
  }
}
