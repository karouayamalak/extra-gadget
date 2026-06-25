import { Router } from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { protect, adminOnly } from "../middleware/auth.js";

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Use Cloudinary for storage when credentials are provided, otherwise fallback to memory
let storage;

if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: "extragadget/products",
      allowed_formats: ["jpg", "jpeg", "png", "webp", "gif"],
      transformation: [{ width: 1200, height: 1200, crop: "limit", quality: "auto" }],
    },
  });
} else {
  // Fallback: memory storage (returns buffer — used in dev without Cloudinary)
  storage = multer.memoryStorage();
}

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const ok = allowed.test(file.mimetype) && allowed.test(file.originalname.toLowerCase());
    if (ok) return cb(null, true);
    cb(new Error("Only images (jpeg, jpg, png, webp, gif) are allowed"));
  },
});

const router = Router();

router.post("/", protect, adminOnly, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ message: "No image file provided" });
      return;
    }

    let imageUrl;

    if (process.env.CLOUDINARY_CLOUD_NAME) {
      // Cloudinary path: req.file.path is the Cloudinary URL
      imageUrl = req.file.path;
    } else {
      // Fallback: upload buffer directly to Cloudinary or use a placeholder
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "extragadget/products" },
            (error, result) => {
              if (error) return reject(error);
              resolve(result);
            },
          );
          stream.end(req.file.buffer);
        });
        imageUrl = result.secure_url;
      } else {
        // No Cloudinary in dev — return a placeholder message
        res.status(503).json({
          message:
            "Cloudinary is not configured. Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to your .env file.",
        });
        return;
      }
    }

    res.status(201).json({ url: imageUrl });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: "Failed to upload image: " + error.message });
  }
});

export default router;
