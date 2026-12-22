import jwt from "jsonwebtoken";
import User from "../models/User.js";

export default async function verifyToken(req, res, next) {
  let payload;
  try {
    payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Please login" });
  }
  const user = await User.findById(payload.id);
  if (!user || user.isBlocked)
    return res.status(403).json({ message: "Access denied" });
  req.user = user;
  next();
}
