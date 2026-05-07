const { createClient } = require("redis");

const redisHost = process.env.REDIS_HOST || "127.0.0.1";
const redisClient = createClient({
  url: `redis://${redisHost}:6379`,
});

redisClient.on("error", (err) => {
  console.log("Redis Error:", err);
});

const connectRedis = async () => {
  await redisClient.connect();
  console.log("Redis Connected");
};

module.exports = { redisClient, connectRedis };