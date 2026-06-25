import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "secret", { expiresIn: "30d" });
};

/** Build the safe user response object — always include clientType */
const userResponse = (user, token) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  clientType: user.clientType || "normal",
  avatar: user.avatar,
  ...(token && { token }),
});

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ message: "Please provide name, email and password" });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ message: "Password must be at least 6 characters" });
      return;
    }
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(409).json({ message: "An account with this email already exists" });
      return;
    }
    const user = await User.create({ name, email, password });
    const token = generateToken(String(user._id));
    res.status(201).json(userResponse(user, token));
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ message: "Please provide email and password" });
      return;
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }
    const token = generateToken(String(user._id));
    res.json(userResponse(user, token));
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const decodeIdTokenDev = (idToken) => {
  try {
    const base64Url = idToken.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      Buffer.from(base64, "base64")
        .toString()
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

const googleLoginUser = async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      res.status(400).json({ message: "Google credential token is required" });
      return;
    }

    let payload;
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (clientId) {
      try {
        const ticket = await client.verifyIdToken({
          idToken: credential,
          audience: clientId,
        });
        payload = ticket.getPayload();
      } catch (err) {
        console.error("Google token verification failed, checking dev mode fallback:", err);
        if (process.env.NODE_ENV === "development") {
          payload = decodeIdTokenDev(credential);
        } else {
          res.status(401).json({ message: "Google signature verification failed" });
          return;
        }
      }
    } else {
      if (process.env.NODE_ENV === "development") {
        console.warn(
          "GOOGLE_CLIENT_ID is not configured in .env. Decoding Google ID token payload directly for development.",
        );
        payload = decodeIdTokenDev(credential);
      } else {
        res.status(500).json({ message: "Google Client ID is not configured on the server" });
        return;
      }
    }

    if (!payload) {
      res.status(400).json({ message: "Invalid Google ID token payload" });
      return;
    }

    const { email, name, picture, sub: googleId } = payload;
    if (!email) {
      res.status(400).json({ message: "Google account must have an email address" });
      return;
    }

    let user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      const randomPassword =
        Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      user = await User.create({
        name: name || "Google User",
        email: email.toLowerCase(),
        password: randomPassword,
        googleId,
        avatar: picture,
      });
    } else {
      let modified = false;
      if (!user.googleId) {
        user.googleId = googleId;
        modified = true;
      }
      if (picture && !user.avatar) {
        user.avatar = picture;
        modified = true;
      }
      if (modified) {
        await user.save();
      }
    }

    const token = generateToken(String(user._id));
    res.json(userResponse(user, token));
  } catch (error) {
    console.error("Google login error:", error);
    res.status(500).json({ message: "Google login failed: " + error.message });
  }
};

const getMe = async (req, res) => {
  res.json(userResponse(req.user));
};

/** Admin: list all users */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password").sort({ createdAt: -1 }).lean();
    res.json(users);
  } catch (error) {
    console.error("getAllUsers error:", error);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

/** Admin: update a user's clientType (normal / fidele) */
const updateClientType = async (req, res) => {
  try {
    const { clientType } = req.body;
    if (!clientType || !["normal", "fidele"].includes(clientType)) {
      res.status(400).json({ message: "clientType must be 'normal' or 'fidele'" });
      return;
    }
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    user.clientType = clientType;
    await user.save();
    res.json(userResponse(user));
  } catch (error) {
    console.error("updateClientType error:", error);
    res.status(500).json({ message: "Failed to update client type" });
  }
};

/** Admin: delete a user */
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    if (user.role === "admin") {
      res.status(403).json({ message: "Cannot delete an admin account" });
      return;
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("deleteUser error:", error);
    res.status(500).json({ message: "Failed to delete user" });
  }
};

export {
  getMe,
  loginUser,
  registerUser,
  googleLoginUser,
  getAllUsers,
  updateClientType,
  deleteUser,
};
