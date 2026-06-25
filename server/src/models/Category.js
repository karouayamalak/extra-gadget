import mongoose, { Schema } from "mongoose";
const categorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      // No two categories can have the same name
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      // Unique index — enables fast lookups by URL
      lowercase: true,
      // Always stored in lowercase: "Smart Watches" → "smart-watches"
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      // Optional — not required
    },
    image: {
      type: String,
      required: true,
      // Every category must have an image for the UI
      default: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400",
    },
    icon: {
      type: String,
      default: "📦",
      // Default emoji if none is provided
    },
    productCount: {
      type: Number,
      default: 0,
      // Starts at 0. Updated when products are added/removed.
      min: 0,
      // Cannot be negative
    },
  },
  { timestamps: true },
);
var stdin_default = mongoose.model("Category", categorySchema);
export { stdin_default as default };
