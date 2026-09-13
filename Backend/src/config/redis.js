const Redis = require('ioredis');

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

if (!redisUrl || !token) {
  throw new Error(
    'Missing required Redis configuration: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN must be set.'
  );
}

const host = new URL(redisUrl).hostname;
const client = new Redis(`rediss://default:${token}@${host}:6379`);

module.exports = client;
