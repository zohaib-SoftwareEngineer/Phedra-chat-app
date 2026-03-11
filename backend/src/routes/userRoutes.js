const express = require('express');
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/profile', userController.getProfile);
router.get('/friends', userController.listFriends);
router.get('/users', userController.listUsers);
router.post('/friends/:friendId', userController.addFriend);

module.exports = router;
