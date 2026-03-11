require('dotenv').config();

module.exports = {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwt: {
    secret: process.env.JWT_SECRET || 'change-me-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  mongo: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/chat-app-prototype',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    dir: process.env.LOG_DIR || './logs',
  },
  roles: {
    ADMIN: 'admin',
    USER: 'user',
  },
  admin: {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    phone: process.env.ADMIN_PHONE || '0000000000',
    name: process.env.ADMIN_NAME || 'Admin',
    username: process.env.ADMIN_USERNAME || 'admin',
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    ttls: {
      recentChats: parseInt(process.env.REDIS_TTL_RECENT_CHATS, 10) || 900,      // 15 min
      lastMessage: parseInt(process.env.REDIS_TTL_LAST_MESSAGE, 10) || 1800,    // 30 min
      roomMessages: parseInt(process.env.REDIS_TTL_ROOM_MESSAGES, 10) || 600,  // 10 min
    },
  },
  cache: {
    recentChatsLimit: 30,
    topChatsCount: 10,
    topChatsMessagesCount: 20,
  },
};
