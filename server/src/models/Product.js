import mongoose, { Schema } from "mongoose";
const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      // Each product URL must be unique
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      // Price cannot be negative
    },
    originalPrice: {
      type: Number,
      min: 0,
    },
    fidelPrice: {
      type: Number,
      min: 0,
      // Special discounted price for "fidele" (loyal) clients.
      // If set, fidele clients see and pay this price instead of the regular price.
    },
    costPrice: {
      type: Number,
      min: 0,
      // Purchase / wholesale cost — OWNER ONLY.
      // Never exposed to customers. Used to calculate profit margin.
    },
    images: [{ type: String }],
    // Array of strings — each string is an image URL
    category: {
      type: Schema.Types.ObjectId,
      // Stores only the MongoDB _id of a Category
      ref: "Category",
      // "ref" tells Mongoose which model to use for .populate()
      required: true,
      // Every product must belong to a category
    },
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    sku: {
      type: String,
      unique: true,
      sparse: true,
      // "sparse: true" allows multiple documents to have
      // no SKU (null/undefined) without violating uniqueness.
      // Without sparse, unique + optional = error on null values.
      trim: true,
    },
    specs: [
      {
        // Subdocument array — each spec is an embedded object
        // This is a MongoDB "embedded document" pattern.
        // WHY not a separate Specs collection?
        // Specs only make sense in the context of a product.
        // Embedding them avoids an extra database query.
        key: { type: String, required: true },
        value: { type: String, required: true },
        _id: false,
        // Don't auto-generate _id for each spec object
        // We don't need to query individual specs by ID
      },
    ],
    tags: [{ type: String }],
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isOnSale: {
      type: Boolean,
      default: false,
    },
    discount: {
      type: Number,
      min: 0,
      max: 100,
      // Percentage: 0-100
    },
  },
  { timestamps: true },
);
productSchema.index({ name: "text", description: "text", brand: "text" });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isOnSale: 1 });
productSchema.index({ createdAt: -1 });
var stdin_default = mongoose.model("Product", productSchema);
export { stdin_default as default };
