const express = require('express');
const messageController = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.post('/rooms/:roomId/messages', messageController.send);
router.get('/rooms/:roomId/messages', messageController.getMessages);
router.post('/rooms/:roomId/messages/seen', messageController.markSeen);
router.post('/rooms/:roomId/ask-agent', messageController.askAgent);

module.exports = router;
