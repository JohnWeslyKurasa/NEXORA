import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const migrateCoins = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);

    console.log("MongoDB connected successfully");

    const db = mongoose.connection.db;

  

    const result = await db.collection("users").updateMany(
      {},
      [
        {
          $set: {
            interviewCoin: {
              $ifNull: [
                "$interviewCoin",
                {
                  $ifNull: [
                    "$interviewCoins",
                    "$interviewoins"
                  ]
                }
              ]
            }
          }
        },
        {
          $unset: ["interviewCoins", "interviewoins"]
        }
      ]
    );

    console.log("Migration completed:", result);

    const users = await db.collection("users").find(
      {},
      {
        projection: {
          name: 1,
          interviewCoin: 1
        }
      }
    ).toArray();

    console.log("Updated users:", users);

  } catch (error) {
    console.error("Migration error:", error);
  } finally {
    await mongoose.disconnect();
  }
};

migrateCoins();