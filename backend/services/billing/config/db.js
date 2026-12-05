import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("Billing DB connected successfully");
  } catch (error) {
    console.error("Error connecting to Billing MongoDB:", error.message);
  }
};
