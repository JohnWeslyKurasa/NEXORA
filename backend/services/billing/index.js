import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import billingRouter from "./routes/billing.route.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8005;

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("Billing service is running");
});

app.use("/", billingRouter);

app.listen(PORT, () => {
  console.log(`Billing service is running on ${PORT}`);
  connectDB();
});
