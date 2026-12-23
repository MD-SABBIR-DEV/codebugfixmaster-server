import bcrypt from "bcryptjs";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import { OAuth2Client } from "google-auth-library";

const google = new OAuth2Client();
const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
});

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (await User.exists({ email }))
    return res.status(409).json({ message: "Email already used" });
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10),
  });
  generateToken(res, user._id);
  res.status(201).json(publicUser(user));
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user?.password || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: "Wrong email or password" });
  if (user.isBlocked)
    return res.status(403).json({ message: "Account blocked" });
  generateToken(res, user._id);
  res.json(publicUser(user));
}

export const me = (req, res) => res.json(publicUser(req.user));
export async function googleLogin(req, res) {
  let profile;
  try {
    const ticket = await google.verifyIdToken({
      idToken: req.body.credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    profile = ticket.getPayload();
  } catch {
    return res.status(401).json({ message: "Google login failed" });
  }
  if (!profile.email_verified)
    return res.status(401).json({ message: "Email not verified" });

  const email = profile.email.toLowerCase();
  const user = (await User.findOne({ email }))
    || (await User.create({ name: profile.name, email }));
  if (user.isBlocked) return res.status(403).json({ message: "Account blocked" });
  generateToken(res, user._id);
  res.json(publicUser(user));
}
export const logout = (req, res) => res.clearCookie("token").json({ ok: true });
