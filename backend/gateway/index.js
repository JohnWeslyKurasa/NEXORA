import express from "express"
import dotenv from "dotenv"
import proxy from "express-http-proxy"
import cros from "cors"
import morgan from "morgan"
import cookieParser from "cookie-parser"
import { isAuth } from "./middleware/isAuth.js"
import { getCurrentUser } from "./controllers/user.controler.js"
import { proxyWithHeaders } from "./utils/proxyWithHeader.js"
const app=express()
dotenv.config()
app.set("trust proxy", 1)

app.use(express.json())

const allowedOrigins = [
    process.env.FRONTEND_URL,
    process.env.CLIENT_URL,
    "https://nexora-phi-ruddy.vercel.app",
    "http://localhost:5173",
].filter(Boolean);

app.use(cros({
    origin: (origin, callback) => {
        if (
            !origin ||
            allowedOrigins.includes(origin) ||
            /^https:\/\/nexora.*\.vercel\.app$/.test(origin)
        ) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
}))

app.use(morgan("dev"))
app.use(cookieParser())

const PORT=process.env.PORT || 6000

app.get("/",(req,res)=>{
    res.send("Gateway is running")
})

app.use("/api/auth", proxy(process.env.AUTH_SERVICE_URL))
app.use("/api/resume",isAuth, proxyWithHeaders(process.env.RESUME_SERVICE_URL))
app.use("/api/interview",isAuth, proxyWithHeaders(process.env.INTERVIEW_SERVICE_URL))
app.use("/api/roadmap",isAuth, proxyWithHeaders(process.env.ROADMAP_SERVICE_URL))
app.use("/api/billing",isAuth, proxyWithHeaders(process.env.BILLING_SERVICE_URL))
app.get("/api/me",isAuth,getCurrentUser)


app.listen(PORT, ()=>{
    console.log(`Gateway is running on ${PORT}`)
})