import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("Interview DB connected successfully");
  } catch (error) {
    console.error("Error connecting to Interview MongoDB:", error.message);
  }
};
