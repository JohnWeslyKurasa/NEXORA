import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import roadmapRouter from "./routes/roadmap.route.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8004;

app.use(express.json());

app.get("/health", (req, res) => {
  res.send("Roadmap service is running");
});

app.use("/", roadmapRouter);

app.listen(PORT, () => {
  console.log(`Roadmap service is running on ${PORT}`);
  connectDB();
});
