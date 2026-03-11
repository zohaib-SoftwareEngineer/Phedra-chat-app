const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const logger = require('../utils/logger');
const { AuthReason } = require('../constants');

const SALT_ROUNDS = 10;

async function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

function signToken(payload) {
  return jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
}

function verifyToken(token) {
  return jwt.verify(token, config.jwt.secret);
}

/**
 * Register a new user. Normalizes phone for storage.
 * @param {{ name?: string, username: string, email: string, phone?: string, password: string }} input
 * @returns {Promise<{ success: true, user: object }|{ success: false, reason: string }>}
 */
async function register({ name, username, email, phone, password }) {
  const existing = await userRepository.findByEmail(email) || await userRepository.findByUsername(username) || await userRepository.findByPhone(phone);
  if (existing) {
    logger.warn('Registration failed: user exists', { email, username });
    return { success: false, reason: AuthReason.USER_EXISTS };
  }
  const passwordHash = await hashPassword(password);
  const digitsOnly = String(phone ?? '').replace(/\D/g, '');
  let normalizedPhone = digitsOnly;
  if (digitsOnly.length === 10) normalizedPhone = '0' + digitsOnly;
  else if (digitsOnly.length === 11 && digitsOnly[0] === '0') normalizedPhone = digitsOnly;
  const user = await userRepository.create({
    name: name || username,
    username,
    email,
    phone: normalizedPhone || String(phone ?? '').trim(),
    passwordHash,
    role: config.roles.USER,
  });
  const safe = user.toObject ? user.toObject() : user;
  delete safe.passwordHash;
  logger.info('user_register', { userId: user._id, username });
  return { success: true, user: safe };
}

/**
 * Authenticate user and issue token.
 * @param {{ email: string, password: string }} input
 * @returns {Promise<{ success: true, token: string, user: object }|{ success: false, reason: string }>}
 */
async function login({ email, password }) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    logger.warn('Login failed: user not found', { email });
    return { success: false, reason: AuthReason.INVALID_CREDENTIALS };
  }
  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    logger.warn('Login failed: invalid password', { email });
    return { success: false, reason: AuthReason.INVALID_CREDENTIALS };
  }
  const token = signToken({ userId: user._id.toString(), role: user.role });
  const safe = user.toObject ? user.toObject() : user;
  delete safe.passwordHash;
  logger.info('user_login', { userId: user._id, email });
  return { success: true, token, user: safe };
}

module.exports = {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  register,
  login,
};
