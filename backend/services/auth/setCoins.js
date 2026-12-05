import mongoose from "mongoose";
import dotenv from "dotenv";
import { createClient } from "redis";

dotenv.config();

const fixCoins = async () => {
  try {
    // 1. Fix MongoDB
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("MongoDB connected");

    const db = mongoose.connection.db;

    // Remove stale fields and set 3000 coins atomically
    const result = await db.collection("users").updateMany(
      {},
      {
        $set: { interviewCoin: 3000 },
        $unset: { interviewCoins: "", interviewoins: "" }
      }
    );
    console.log(`\n✅ Fixed ${result.modifiedCount} user(s): set interviewCoin=3000, removed interviewCoins/interviewoins`);

    const users = await db.collection("users").find({}, {
      projection: { name: 1, email: 1, interviewCoin: 1, interviewCoins: 1 }
    }).toArray();
    console.log("\nFinal user state:");
    users.forEach(u => console.log(`  ${u.email} → interviewCoin: ${u.interviewCoin}, interviewCoins: ${u.interviewCoins ?? "(removed)"}`));

    await mongoose.disconnect();

    // 2. Clear Redis sessions so next login picks up fresh DB data
    const redis = createClient({ url: process.env.REDIS_URL });
    redis.on("error", (e) => console.error("Redis error:", e.message));
    await redis.connect();

    const keys = await redis.keys("session:*");
    if (keys.length > 0) {
      await redis.del(keys);
      console.log(`\n🗑️  Cleared ${keys.length} Redis session(s) — please log out and log back in.`);
    } else {
      console.log("\n(No active Redis sessions found — just log back in normally.)");
    }

    await redis.quit();
    console.log("\n✅ Done! Now: log out → log back in → coins will show 3000.");

  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
};

fixCoins();
