const config = require('../config');
const userRepository = require('../repositories/userRepository');
const logger = require('../utils/logger');

async function getProfile(userId) {
  const user = await userRepository.findById(userId);
  if (!user) return { success: false, reason: 'USER_NOT_FOUND' };
  return { success: true, user };
}

async function addFriend(requesterId, friendId) {
  if (requesterId.toString() === friendId.toString()) {
    return { success: false, reason: 'CANNOT_ADD_SELF' };
  }
  const friend = await userRepository.findById(friendId);
  if (!friend) return { success: false, reason: 'USER_NOT_FOUND' };
  const updated = await userRepository.addFriend(requesterId, friendId);
  logger.info('Friend added', { requesterId, friendId });
  return { success: true, user: updated };
}

async function listFriends(userId) {
  const user = await userRepository.findById(userId);
  if (!user || !user.friendIds || !user.friendIds.length) {
    return { success: true, friends: [] };
  }
  const friends = await userRepository.findByIds(user.friendIds);
  return { success: true, friends };
}

async function listUsers(userId) {
  const User = require('../models/User');
  const all = await User.find({ _id: { $ne: userId } }).select('-passwordHash').limit(100).lean();
  return { success: true, users: all };
}

module.exports = {
  getProfile,
  addFriend,
  listFriends,
  listUsers,
};
