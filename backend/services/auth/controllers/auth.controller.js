import { app } from "../configs/firebase.js"
import { getAuth } from "firebase-admin/auth"
import crypto from "crypto"
import redis from "../../../shared/redis.js/redis.js";
import User from "../models/user.model.js"


export const GoogleAuth = async (req, res) => {
  try {
    const { token } = req.body;

    const decoded = await getAuth(app).verifyIdToken(token);

    let user = await User.findOne({ firebaseUid: decoded.uid });

    if (!user) {
      user = await User.create({
        firebaseUid: decoded.uid,
        name: decoded.name,
        email: decoded.email,
        interviewCoin: 150
      });
    }


    const sessionToken = crypto.randomUUID();

    await redis.set(
      `session:${sessionToken}`,
      JSON.stringify({
        userId: user._id,
        name: user.name,
        email: user.email,
        interviewCoin: user.interviewCoin ?? 150
      }),
      "EX",
      7 * 24 * 60 * 60
    );

    res.cookie("session", sessionToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(200).json({
      message: "User authenticated successfully",
      user: {
        userId: user._id,
        name: user.name,
        email: user.email,
        interviewCoin: user.interviewCoin ?? 150
      }
    });

  } catch (error) {
    return res.status(500).json({
      message: "Google authentication failed",
      error: error.message
    });
  }
};



export const Logout = async (req, res) => {
  try {
    const sessionId = req.cookies?.session;

    if (sessionId) {
      await redis.del(`session:${sessionId}`);
    }

    res.clearCookie("session", {
      httpOnly: true,
      secure: true,
      sameSite: "none"
    });

    return res.status(200).json({
      message: "User logged out successfully"
    });

  } catch (error) {
    return res.status(500).json({
      message: "Logout failed",
      error: error.message
    });
  }
};



export const useCoins = async (req, res) => {
  try {
    const sessionId = req.cookies?.session;

    if (!sessionId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const session = await redis.get(`session:${sessionId}`);

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again.",
      });
    }

    const sessionData = JSON.parse(session);
    const { coins, action } = req.body;

    // Validate requested coins
    if (!Number.isInteger(coins) || coins <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid coins are required",
      });
    }

    // Use atomic findOneAndUpdate to avoid read-then-write drift
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: sessionData.userId,
        interviewCoin: { $gte: coins }   // ensure enough coins atomically
      },
      {
        $inc: { interviewCoin: -coins },
        $unset: { interviewCoins: "", interviewoins: "" }  // clean stale fields
      },
      { new: true }
    );

    if (!updatedUser) {
      // Either user not found OR not enough coins
      const user = await User.findById(sessionData.userId);
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
      return res.status(403).json({
        success: false,
        message: "Not enough interview coins",
        interviewCoin: Number(user.interviewCoin) || 0,
      });
    }

    const newBalance = Number(updatedUser.interviewCoin);
    console.log("Coins after deduction:", newBalance);

    // Update Redis session
    await redis.set(
      `session:${sessionId}`,
      JSON.stringify({
        userId: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        interviewCoin: newBalance,
      }),
      "EX",
      7 * 24 * 60 * 60
    );

    return res.status(200).json({
      success: true,
      message: "Interview coins updated successfully",
      action,
      interviewCoin: newBalance,
    });

  } catch (error) {
    console.error("Use Coins Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};