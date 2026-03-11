const messageService = require('../services/messageService');
const aiAgentService = require('../services/aiAgentService');
const messageRepository = require('../repositories/messageRepository');
const roomRepository = require('../repositories/roomRepository');

async function send(req, res, next) {
  try {
    const { roomId } = req.params;
    const { content, type } = req.body;
    const result = await messageService.sendMessage(roomId, req.user.userId, content || '', type);
    if (!result.success) {
      if (result.reason === 'FORBIDDEN') return res.status(403).json({ error: 'Not a member of this room' });
      return res.status(400).json({ error: result.reason });
    }
    return res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function getMessages(req, res, next) {
  try {
    const { roomId } = req.params;
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
    const before = req.query.before;
    const result = await messageService.getMessages(roomId, req.user.userId, limit, before);
    if (!result.success) {
      if (result.reason === 'FORBIDDEN') return res.status(403).json({ error: 'Not a member of this room' });
      return res.status(400).json({ error: result.reason });
    }
    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function askAgent(req, res, next) {
  try {
    const { roomId } = req.params;
    const { message } = req.body;
    const isMember = await roomRepository.isMember(roomId, req.user.userId);
    if (!isMember) return res.status(403).json({ error: 'Not a member of this room' });
    const agentResult = await aiAgentService.getSuggestion(message || '');
    if (!agentResult.success) return res.status(500).json({ error: 'Agent unavailable' });
    const saved = await messageRepository.create({
      roomId,
      senderId: req.user.userId,
      content: message || '',
      type: 'text',
    });
    const aiMessage = await messageRepository.create({
      roomId,
      senderId: req.user.userId,
      content: agentResult.suggestion,
      type: 'ai_suggestion',
      metadata: { category: agentResult.category },
    });
    return res.status(200).json({
      success: true,
      suggestion: agentResult.suggestion,
      category: agentResult.category,
      messageId: saved._id,
      aiMessageId: aiMessage._id,
    });
  } catch (err) {
    next(err);
  }
}

async function markSeen(req, res, next) {
  try {
    const { roomId } = req.params;
    const { messageIds } = req.body;
    if (!Array.isArray(messageIds) || messageIds.length === 0) {
      return res.status(400).json({ error: 'messageIds array required' });
    }
    const result = await messageService.markMessagesSeen(roomId, req.user.userId, messageIds);
    if (!result.success) {
      if (result.reason === 'FORBIDDEN') return res.status(403).json({ error: 'Not a member of this room' });
      return res.status(400).json({ error: result.reason });
    }
    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { send, getMessages, askAgent, markSeen };
