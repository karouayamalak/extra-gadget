import mongoose, { Schema } from "mongoose";
const orderSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      // Every order must belong to a logged-in user
    },
    items: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: { type: String, required: true },
        image: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 },
        costPrice: { type: Number, min: 0 },
        _id: false,
        // No auto-generated _id for order items
      },
    ],
    shippingAddress: {
      fullName: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      wilaya: { type: String, required: true },
      country: { type: String, required: true, default: "Algeria" },
      postalCode: { type: String },
      phone: { type: String, required: true },
    },
    paymentMethod: {
      type: String,
      required: true,
      default: "Cash on Delivery",
      enum: ["Credit Card", "PayPal", "Bank Transfer", "Cash on Delivery"],
    },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, default: 0, min: 0 },
    tax: { type: Number, required: true, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      // Order lifecycle:
      //   pending → processing → shipped → delivered
      //   (any stage) → cancelled
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
      // All new orders start as "pending"
    },
    paidAt: { type: Date },
    // Optional — set by payment integration
    deliveredAt: { type: Date },
    // Optional — set when delivered
  },
  { timestamps: true },
);
orderSchema.index({ user: 1, createdAt: -1 });
var stdin_default = mongoose.model("Order", orderSchema);
export { stdin_default as default };
