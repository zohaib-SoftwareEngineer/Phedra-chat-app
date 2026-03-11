const logger = require('../utils/logger');

function errorHandler(err, req, res, next) {
  logger.error('Request error', { error: err.message, stack: err.stack, path: req.path });
  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';
  res.status(status).json({ error: message });
}

module.exports = errorHandler;
