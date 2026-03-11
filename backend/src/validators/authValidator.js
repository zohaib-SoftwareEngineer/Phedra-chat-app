const { body } = require('express-validator');

const registerRules = [
  body('name').optional().trim().isLength({ max: 100 }),
  body('username').trim().isLength({ min: 2, max: 30 }).withMessage('Username 2-30 chars'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('phone').trim().notEmpty().withMessage('Phone number required'),
  body('password').isLength({ min: 6 }).withMessage('Password at least 6 characters'),
];

const loginRules = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
];

module.exports = { registerRules, loginRules };
