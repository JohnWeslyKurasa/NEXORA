import express from "express";
import {
  createOrder,
  getPlans,
  getTransactions,
  verifyPayment,
} from "../controllers/billing.controller.js";

const billingRouter = express.Router();

billingRouter.get("/plans", getPlans);
billingRouter.post("/create-order", createOrder);
billingRouter.post("/verify", verifyPayment);
billingRouter.get("/history", getTransactions);

export default billingRouter;
