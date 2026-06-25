import { Router } from "express";
import {
  getShippingRates,
  createShippingRate,
  updateShippingRate,
  deleteShippingRate,
  bulkUpdateZoneRates,
} from "../controllers/shippingController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.get("/", getShippingRates);
router.post("/", protect, adminOnly, createShippingRate);
router.put("/bulk-zone", protect, adminOnly, bulkUpdateZoneRates);
router.put("/:id", protect, adminOnly, updateShippingRate);
router.delete("/:id", protect, adminOnly, deleteShippingRate);

var stdin_default = router;
export { stdin_default as default };
