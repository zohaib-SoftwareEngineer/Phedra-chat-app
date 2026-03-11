const { body } = require('express-validator');

const createDirectRules = [
  body('otherUserPhone').notEmpty().trim().withMessage('otherUserPhone required'),
];

const createGroupRules = [
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Room name 1-100 chars'),
  body('topic').optional().trim().isLength({ max: 200 }),
  body('memberPhones').optional().isArray(),
  body('memberPhones.*').optional().trim().notEmpty(),
];

const addMemberRules = [
  body('phone').notEmpty().trim().withMessage('phone required'),
];

module.exports = { createDirectRules, createGroupRules, addMemberRules };
