const mongoose = require('mongoose');
const config = require('../config');
const logger = require('../utils/logger');

async function connect() {
  try {
    await mongoose.connect(config.mongo.uri);
    logger.info('MongoDB connected', { uri: config.mongo.uri.replace(/\/\/[^@]+@/, '//***@') });
  } catch (err) {
    logger.error('MongoDB connection error', { error: err.message });
    throw err;
  }
}

async function disconnect() {
  await mongoose.disconnect();
  logger.info('MongoDB disconnected');
}

module.exports = { connect, disconnect };
