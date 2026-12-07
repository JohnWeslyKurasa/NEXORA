import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL;

const redis = new Redis(redisUrl, {
  family: 0,
  ...(redisUrl?.startsWith("rediss://")
    ? { tls: { rejectUnauthorized: false } }
    : {}),
});

redis.on("connect", () => {
  console.log("redis connected");
});

redis.on("error", (err) => {
  console.error("redis error:", err?.code || err?.message || err);
});

export default redis;
