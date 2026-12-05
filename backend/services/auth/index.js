
import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./configs/db.js";
import authRouter from "./routes/auth.route.js";
import cookieParser from "cookie-parser";
dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

const PORT = process.env.PORT || 6001;

app.use(express.json());

app.get("/", (req, res) => {
    res.send("auth service is running");
});



app.use("/", authRouter)

app.listen(PORT, async () => {
    console.log(`auth service is running on ${PORT}`);
    await connectDB();
});
