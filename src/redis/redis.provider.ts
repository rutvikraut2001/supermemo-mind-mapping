// src/redis/redis.provider.ts
import { createClient } from 'redis';

import 'dotenv/config';

export const redisClient = createClient({
  url: process.env.REDIS_URL,
});

redisClient.on('error', (err) => {
  console.error('Redis error:', err);
});

redisClient.connect();