const { createClient } = require('redis');
const config = require('../config');
const logger = require('../utils/logger');

let client = null;
let connectFailed = false;
let lastErrorLog = 0;
const ERROR_LOG_INTERVAL_MS = 10000;

async function getRedis() {
  if (connectFailed) return null;
  if (client) return client;
  try {
    client = createClient({
      url: config.redis.url,
      socket: { connectTimeout: 2000 },
    });
    client.on('error', (err) => {
      const now = Date.now();
      if (now - lastErrorLog >= ERROR_LOG_INTERVAL_MS) {
        lastErrorLog = now;
        logger.warn('Redis error', { error: err?.message ?? String(err ?? 'unknown') });
      }
    });
    client.on('connect', () => logger.info('Redis connected'));
    await client.connect();
    return client;
  } catch (err) {
    connectFailed = true;
    logger.warn('Redis connect failed, cache disabled', { error: err.message });
    return null;
  }
}

async function get(key) {
  const c = await getRedis();
  if (!c) return null;
  try {
    const val = await c.get(key);
    return val ? JSON.parse(val) : null;
  } catch (err) {
    logger.warn('Redis get failed', { key, error: err.message });
    return null;
  }
}

async function set(key, value, ttlSeconds) {
  const c = await getRedis();
  if (!c) return;
  try {
    const serialized = JSON.stringify(value);
    if (ttlSeconds) await c.setEx(key, ttlSeconds, serialized);
    else await c.set(key, serialized);
  } catch (err) {
    logger.warn('Redis set failed', { key, error: err.message });
  }
}

async function del(key) {
  const c = await getRedis();
  if (!c) return;
  try {
    await c.del(key);
  } catch (err) {
    logger.warn('Redis del failed', { key, error: err.message });
  }
}

async function disconnect() {
  if (client) {
    await client.quit();
    client = null;
    logger.info('Redis disconnected');
  }
}

module.exports = { getRedis, get, set, del, disconnect };
