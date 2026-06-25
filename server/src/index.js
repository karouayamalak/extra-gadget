import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import categoryRoutes from "./routes/categories.js";
import orderRoutes from "./routes/orders.js";
import statsRoutes from "./routes/stats.js";
import uploadRoutes from "./routes/upload.js";
import shippingRoutes from "./routes/shipping.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5e3;
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "http://localhost:3000",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const isLocalhost = /^http:\/\/localhost:\d+$/.test(origin);
      if (isLocalhost || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/shipping", shippingRoutes);
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "ExtraGadget API is running",
    timestamp: /* @__PURE__ */ new Date().toISOString(),
    // ISO format: "2026-06-16T20:00:00.000Z"
  });
});
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`
🚀 ExtraGadget Server started`);
    console.log(`📡 API running at: http://localhost:${PORT}/api`);
    console.log(`🔍 Health check:  http://localhost:${PORT}/api/health`);
    console.log(`🌍 Env: ${process.env.NODE_ENV || "development"}
`);
  });
});
