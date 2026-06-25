import mongoose, { Schema } from "mongoose";

const shippingSettingSchema = new Schema(
  {
    wilayaCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    shippingCost: {
      type: Number,
      required: true,
      min: 0,
      default: 500,
    },
    zone: {
      type: String,
      enum: ["local", "near", "north", "south"],
      default: "north",
    },
  },
  { timestamps: true },
);

var stdin_default = mongoose.model("ShippingSetting", shippingSettingSchema);
export { stdin_default as default };
