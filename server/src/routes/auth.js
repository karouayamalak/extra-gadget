import { Router } from "express";
import {
  registerUser,
  loginUser,
  getMe,
  googleLoginUser,
  getAllUsers,
  updateClientType,
  deleteUser,
} from "../controllers/authController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", googleLoginUser);
router.get("/me", protect, getMe);

// Admin: user management
router.get("/users", protect, adminOnly, getAllUsers);
router.put("/users/:id/client-type", protect, adminOnly, updateClientType);
router.delete("/users/:id", protect, adminOnly, deleteUser);

var stdin_default = router;
export { stdin_default as default };
