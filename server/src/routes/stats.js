import { Router } from "express";
import { getDashboardStats } from "../controllers/statsController.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();
router.get("/", protect, adminOnly, getDashboardStats);
var stdin_default = router;
export { stdin_default as default };
