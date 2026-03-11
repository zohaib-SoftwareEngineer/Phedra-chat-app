const aiAgentService = require('../services/aiAgentService');

async function getSuggestion(req, res, next) {
  try {
    const { message } = req.body;
    const result = await aiAgentService.getSuggestion(message || '');
    if (!result.success) return res.status(500).json({ error: 'Agent unavailable' });
    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { getSuggestion };
