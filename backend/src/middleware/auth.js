const authService = require('../services/authService');
const logger = require('../utils/logger');

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid authorization' });
  }
  const token = header.slice(7);
  try {
    const payload = authService.verifyToken(token);
    req.user = { userId: payload.userId, role: payload.role };
    next();
  } catch (err) {
    logger.warn('Invalid token', { message: err.message });
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = { authenticate };
