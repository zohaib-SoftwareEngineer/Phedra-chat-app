const express = require('express');
const roomController = require('../controllers/roomController');
const { authenticate } = require('../middleware/auth');
const { createDirectRules, createGroupRules, addMemberRules } = require('../validators/roomValidator');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

router.get('/check-phone', roomController.checkPhone);
router.post('/direct', createDirectRules, validate, roomController.createDirect);
router.post('/group', createGroupRules, validate, roomController.createGroup);
router.get('/', roomController.listMyRooms);
router.get('/:roomId', roomController.getRoom);
router.post('/:roomId/members', addMemberRules, validate, roomController.addMember);
router.delete('/:roomId/members/:userId', roomController.removeMember);

module.exports = router;
