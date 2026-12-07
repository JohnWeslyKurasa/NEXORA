import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL;

const redis = new Redis(redisUrl, {
  family: 0,
  keepAlive: 10000,
  maxRetriesPerRequest: null,
  ...(redisUrl?.startsWith("rediss://")
    ? { tls: { rejectUnauthorized: false } }
    : {}),
});

redis.on("connect", () => {
  console.log("redis connected");
});

redis.on("error", (err) => {
  const code = err?.code || err?.message || String(err);
  if (code !== "ECONNRESET") {
    console.error("redis error:", code);
  }
});

export default redis;
