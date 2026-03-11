const express = require('express');
const aiAgentController = require('../controllers/aiAgentController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.post('/suggest', aiAgentController.getSuggestion);

module.exports = router;
