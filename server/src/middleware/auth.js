import jwt from "jsonwebtoken";
import User from "../models/User.js";
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ message: "No token, authorization denied" });
      return;
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      res.status(401).json({ message: "User not found, token invalid" });
      return;
    }
    req.user = {
      _id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    };
    next();
  } catch (error) {
    res.status(401).json({ message: "Token is not valid" });
  }
};
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Access denied: Admin only" });
  }
};
/** Optional: populate req.user if a valid token is present, but don't reject anonymous requests. */
const optionalAuth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
      const user = await User.findById(decoded.id).select("-password");
      if (user) {
        req.user = {
          _id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
        };
      }
    }
  } catch (_err) {
    // Ignore invalid/expired tokens for optional auth — just treat as anonymous
  }
  next();
};
export { adminOnly, protect, optionalAuth };
