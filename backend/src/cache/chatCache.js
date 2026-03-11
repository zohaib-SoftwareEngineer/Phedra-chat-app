const redis = require('../database/redis');
const config = require('../config');
const logger = require('../utils/logger');

const TTL = config.redis.ttls;
const LIMIT = config.cache.recentChatsLimit;
const TOP = config.cache.topChatsCount;
const TOP_MSGS = config.cache.topChatsMessagesCount;

function userRecentChatsKey(userId) {
  return `user:${userId}:recent_chats`;
}

function roomMessagesKey(roomId) {
  return `room:${roomId}:messages`;
}

async function getRecentChats(userId) {
  try {
    const key = userRecentChatsKey(userId);
    const data = await redis.get(key);
    return data;
  } catch (err) {
    logger.warn('Redis getRecentChats failed', { userId, error: err.message });
    return null;
  }
}

async function setRecentChats(userId, chatsWithLastMessage, messagesByRoomId) {
  try {
    const key = userRecentChatsKey(userId);
    const payload = chatsWithLastMessage.slice(0, LIMIT);
    await redis.set(key, payload, TTL.recentChats);

    const topRooms = payload.slice(0, TOP);
    for (const entry of topRooms) {
      const roomId = entry.room._id.toString();
      const messages = messagesByRoomId && messagesByRoomId.get(roomId);
      if (messages && messages.length > 0) {
        await redis.set(roomMessagesKey(roomId), messages, TTL.roomMessages);
      }
    }
  } catch (err) {
    logger.warn('Redis setRecentChats failed', { userId, error: err.message });
  }
}

async function getCachedRoomMessages(roomId) {
  try {
    const key = roomMessagesKey(roomId);
    const data = await redis.get(key);
    return data;
  } catch (err) {
    logger.warn('Redis getCachedRoomMessages failed', { roomId, error: err.message });
    return null;
  }
}

async function invalidateRecentChatsForUser(userId) {
  try {
    await redis.del(userRecentChatsKey(userId));
  } catch (err) {
    logger.warn('Redis invalidateRecentChatsForUser failed', { userId, error: err.message });
  }
}

async function invalidateRoomMessages(roomId) {
  try {
    await redis.del(roomMessagesKey(roomId));
  } catch (err) {
    logger.warn('Redis invalidateRoomMessages failed', { roomId, error: err.message });
  }
}

module.exports = {
  getRecentChats,
  setRecentChats,
  getCachedRoomMessages,
  invalidateRecentChatsForUser,
  invalidateRoomMessages,
  LIMIT,
  TOP,
  TOP_MSGS,
};
