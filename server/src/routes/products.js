import { Router } from "express";
import {
  getProducts,
  getProductBySlug,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { protect, adminOnly, optionalAuth } from "../middleware/auth.js";

const router = Router();

// Public routes — optionalAuth populates req.user when a valid token is sent.
// productController uses req.user?.role to decide whether to include costPrice.
router.get("/", optionalAuth, getProducts);
router.get("/id/:id", optionalAuth, getProductById);
router.get("/:slug", optionalAuth, getProductBySlug);

// Protected admin-only mutation routes
router.post("/", protect, adminOnly, createProduct);
router.put("/:id", protect, adminOnly, updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

var stdin_default = router;
export { stdin_default as default };
