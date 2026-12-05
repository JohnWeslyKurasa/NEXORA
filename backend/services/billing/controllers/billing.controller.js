import crypto from "crypto";
import mongoose from "mongoose";
import redis from "../../../shared/redis.js/redis.js";
import razorpay from "../config/razorpay.js";
import Transaction from "../models/transaction.model.js";

export const PLANS = [
  {
    id: "starter",
    name: "Starter Pack",
    coins: 100,
    amount: 99,
    currency: "INR",
    description: "5 AI Mock Interviews or 10 Roadmaps",
  },
  {
    id: "pro",
    name: "Pro Pack",
    coins: 350,
    amount: 249,
    currency: "INR",
    popular: true,
    description: "17+ AI Mock Interviews with full reports",
  },
  {
    id: "ultimate",
    name: "Ultimate Pack",
    coins: 1000,
    amount: 499,
    currency: "INR",
    description: "Unlimited practice for placement season",
  },
];

export const getPlans = (req, res) => {
  return res.status(200).json({ success: true, plans: PLANS });
};

export const createOrder = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { planId } = req.body;
    const plan = PLANS.find((p) => p.id === planId);
    if (!plan) {
      return res.status(400).json({ success: false, message: "Invalid plan" });
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Razorpay credentials are not configured",
      });
    }

    const rzpOrder = await razorpay.orders.create({
      amount: plan.amount * 100,
      currency: plan.currency,
      receipt: `rcpt_${Date.now()}_${String(userId).slice(-6)}`,
      notes: {
        userId: String(userId),
        planId: plan.id,
        coins: String(plan.coins),
      },
    });

    const transaction = await Transaction.create({
      userId,
      planId: plan.id,
      planName: plan.name,
      coinsAdded: plan.coins,
      amount: plan.amount,
      currency: plan.currency,
      orderId: rzpOrder.id,
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      order: {
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        plan,
        transactionId: transaction._id,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (error) {
    console.error("Create Order Error:", error);
    return res.status(500).json({
      success: false,
      message: error?.error?.description || error.message || "Failed to create order",
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId,
      paymentId,
      signature,
    } = req.body;

    const finalOrderId = razorpay_order_id || orderId;
    const finalPaymentId = razorpay_payment_id || paymentId;
    const finalSignature = razorpay_signature || signature;

    if (!finalOrderId) {
      return res
        .status(400)
        .json({ success: false, message: "Order ID is required" });
    }

    const transaction = await Transaction.findOne({
      orderId: finalOrderId,
      userId,
    });

    if (!transaction) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    if (transaction.status === "paid" && transaction.coinsCredited) {
      return res.status(200).json({
        success: true,
        message: "Order already verified",
        transaction,
      });
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Razorpay secret is not configured",
      });
    }

    if (!finalPaymentId || !finalSignature) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay paymentId or signature",
      });
    }

    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${finalOrderId}|${finalPaymentId}`)
      .digest("hex");

    if (expected !== finalSignature) {
      transaction.status = "failed";
      await transaction.save();
      return res
        .status(400)
        .json({ success: false, message: "Invalid payment signature" });
    }

    // Update user's interviewCoin in shared MongoDB users collection BEFORE marking coinsCredited
    const usersCollection = mongoose.connection.db.collection("users");
    const userFilter = mongoose.Types.ObjectId.isValid(userId)
      ? { _id: new mongoose.Types.ObjectId(userId) }
      : { _id: userId };

    let updatedUser = await usersCollection.findOneAndUpdate(
      userFilter,
      {
        $inc: { interviewCoin: transaction.coinsAdded },
        $unset: { interviewCoins: "", interviewoins: "" },
      },
      { returnDocument: "after" }
    );

    if (!updatedUser && mongoose.Types.ObjectId.isValid(userId)) {
      updatedUser = await usersCollection.findOneAndUpdate(
        { _id: userId },
        {
          $inc: { interviewCoin: transaction.coinsAdded },
          $unset: { interviewCoins: "", interviewoins: "" },
        },
        { returnDocument: "after" }
      );
    }

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "Payment verified, but user record was not found",
      });
    }

    transaction.paymentId = finalPaymentId;
    transaction.status = "paid";
    transaction.coinsCredited = true;
    await transaction.save();

    const newCoinBalance = Number(updatedUser.interviewCoin) || 0;

    // Update Redis session if session cookie exists
    const sessionId = req.cookies?.session;
    if (sessionId) {
      const cached = await redis.get(`session:${sessionId}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        parsed.interviewCoin = newCoinBalance;
        await redis.set(
          `session:${sessionId}`,
          JSON.stringify(parsed),
          "EX",
          7 * 24 * 60 * 60
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified and coins added",
      interviewCoin: newCoinBalance,
      transaction,
    });
  } catch (error) {
    console.error("Verify Payment Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to verify payment",
      error: error.message,
    });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const transactions = await Transaction.find({ userId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      transactions,
    });
  } catch (error) {
    console.error("Get Transactions Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch transactions",
      error: error.message,
    });
  }
};
