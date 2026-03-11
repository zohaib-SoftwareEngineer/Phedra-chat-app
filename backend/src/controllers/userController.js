const userService = require('../services/userService');

async function getProfile(req, res, next) {
  try {
    const result = await userService.getProfile(req.user.userId);
    if (!result.success) return res.status(404).json({ error: 'User not found' });
    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function addFriend(req, res, next) {
  try {
    const result = await userService.addFriend(req.user.userId, req.params.friendId);
    if (!result.success) {
      if (result.reason === 'USER_NOT_FOUND') return res.status(404).json({ error: 'User not found' });
      if (result.reason === 'CANNOT_ADD_SELF') return res.status(400).json({ error: 'Cannot add yourself' });
      return res.status(400).json({ error: result.reason });
    }
    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function listFriends(req, res, next) {
  try {
    const result = await userService.listFriends(req.user.userId);
    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const result = await userService.listUsers(req.user.userId);
    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, addFriend, listFriends, listUsers };
