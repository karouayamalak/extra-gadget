import mongoose from "mongoose";
const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || "";
    await mongoose.connect(uri);
    console.log(`🍃 MongoDB connected: ${uri.split("/").pop()}`);
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    process.exit(1);
  }
};
export { connectDB };
