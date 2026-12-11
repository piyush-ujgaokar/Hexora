import Redis from "ioredis"

export function createRedisClient({ commandTimeout = 10000 } = {}) {
    const redis = new Redis(process.env.REDIS_URL || "redis://127.0.0.1:6379", { commandTimeout });
    redis.on("ready", () => console.log("Redis ready"));
    redis.on("error", error => console.error("Redis connection error", error.code ?? error.name));
    return redis;
}


