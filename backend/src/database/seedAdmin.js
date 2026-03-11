const config = require('../config');
const userRepository = require('../repositories/userRepository');
const authService = require('../services/authService');
const logger = require('../utils/logger');

/**
 * Creates a default admin user at startup if ADMIN_EMAIL and ADMIN_PASSWORD
 * are set in .env and no user with that email exists. Admin can then login
 * with those credentials.
 */
async function seedAdmin() {
  const { email, password, phone, name, username } = config.admin || {};
  if (!email || !password) return;

  const existing = await userRepository.findByEmail(email);
  if (existing) return;

  const passwordHash = await authService.hashPassword(password);
  let normalizedPhone = String(phone ?? '0000000000').trim().replace(/\s/g, '').replace(/\D/g, '');
  if (normalizedPhone.length === 10 && /^\d+$/.test(normalizedPhone)) normalizedPhone = '0' + normalizedPhone;
  else if (!normalizedPhone) normalizedPhone = '0000000000';
  await userRepository.create({
    name: name || 'Admin',
    username: username || 'admin',
    email,
    phone: normalizedPhone,
    passwordHash,
    role: config.roles.ADMIN,
  });
  logger.info('Admin user created for login', { email });
}

module.exports = { seedAdmin };
