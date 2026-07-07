const Redis = require('ioredis');

const redisOptions = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  retryStrategy(times) {
    const delay = Math.min(times * 50, 2000);
    return delay;
  }
};

if (process.env.REDIS_PASSWORD) {
  redisOptions.password = process.env.REDIS_PASSWORD;
}

const redis = new Redis(redisOptions);

redis.on('connect', () => {
  console.log(`Redis connected to ${redisOptions.host}:${redisOptions.port}`);
});

redis.on('error', (err) => {
  console.error('Redis connection error:', err);
});

module.exports = redis;
