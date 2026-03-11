const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const roomRoutes = require('./roomRoutes');
const messageRoutes = require('./messageRoutes');
const aiAgentRoutes = require('./aiAgentRoutes');

const router = express.Router();

router.get('/health', (req, res) => res.status(200).json({ status: 'ok', service: 'phedra' }));
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/rooms', roomRoutes);
router.use('/', messageRoutes);
router.use('/ai', aiAgentRoutes);

module.exports = router;
