import express from "express"
import { GoogleAuth,Logout, useCoins } from "../controllers/auth.controller.js"

const authRouter=express.Router()

authRouter.post("/login",GoogleAuth)

authRouter.post("/logout",Logout)

authRouter.post("/use-coins",useCoins)

export default authRouter