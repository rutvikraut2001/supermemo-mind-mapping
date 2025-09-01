"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisClient = void 0;
const redis_1 = require("redis");
require("dotenv/config");
exports.redisClient = (0, redis_1.createClient)({
    url: process.env.REDIS_URL,
});
exports.redisClient.on('error', (err) => {
    console.error('Redis error:', err);
});
exports.redisClient.connect();
//# sourceMappingURL=redis.provider.js.map