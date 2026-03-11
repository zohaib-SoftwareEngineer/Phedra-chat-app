const roomRepository = require('../repositories/roomRepository');
const userRepository = require('../repositories/userRepository');
const messageRepository = require('../repositories/messageRepository');
const chatCache = require('../cache/chatCache');
const logger = require('../utils/logger');
const { RoomReason, CACHE_READ_TIMEOUT_MS } = require('../constants');

function invalidateCacheForUsers(userIds) {
  userIds.forEach((id) => chatCache.invalidateRecentChatsForUser(String(id)).catch(() => {}));
}

async function findUserByPhone(phone) {
  return (await userRepository.findByPhone(phone)) || (await userRepository.findByPhoneDirect(phone));
}

/**
 * Create or return existing direct room between creator and user identified by phone.
 * @param {string} creatorId
 * @param {string} otherUserPhone
 * @returns {Promise<{ success: true, room: object }|{ success: false, reason: string }>}
 */
async function createDirectRoom(creatorId, otherUserPhone) {
  const other = await findUserByPhone(otherUserPhone);
  if (!other) return { success: false, reason: RoomReason.USER_NOT_FOUND };
  const otherUserId = other._id;
  const existing = await roomRepository.findDirectRoom([creatorId, otherUserId]);
  if (existing) {
    invalidateCacheForUsers([creatorId, otherUserId]);
    return { success: true, room: existing };
  }
  const name = `Direct: ${creatorId}-${otherUserId}`;
  const room = await roomRepository.create({
    name,
    type: 'direct',
    memberIds: [creatorId, otherUserId],
    adminIds: [creatorId, otherUserId],
    createdBy: creatorId,
  });
  invalidateCacheForUsers([creatorId, otherUserId]);
  logger.info('room_created', { roomId: room._id, creatorId, otherUserPhone, type: 'direct' });
  return { success: true, room: room.toObject ? room.toObject() : room };
}

/**
 * Create a group room and add members by phone. Resolves users in parallel.
 * @param {string} creatorId
 * @param {string} name
 * @param {string} [topic]
 * @param {string[]} [initialMemberPhones]
 * @returns {Promise<{ success: true, room: object }|{ success: false, reason: string }>}
 */
async function createGroupRoom(creatorId, name, topic, initialMemberPhones = []) {
  const memberIds = [creatorId];
  const uniquePhones = [...new Set(initialMemberPhones.map((p) => String(p).trim()).filter(Boolean))];
  const users = await Promise.all(uniquePhones.map((phone) => findUserByPhone(phone)));
  for (const user of users) {
    if (user && !memberIds.some((id) => id.toString() === user._id.toString())) memberIds.push(user._id);
  }
  const room = await roomRepository.create({
    name,
    type: 'group',
    memberIds,
    adminIds: [creatorId],
    createdBy: creatorId,
    topic: topic || undefined,
  });
  const populated = await roomRepository.findById(room._id);
  invalidateCacheForUsers(memberIds);
  logger.info('room_created', { roomId: room._id, creatorId, name, type: 'group' });
  return { success: true, room: populated };
}

/**
 * Get a single room if the user is a member.
 * @param {string} roomId
 * @param {string} userId
 */
async function getRoom(roomId, userId) {
  const room = await roomRepository.findById(roomId);
  if (!room) return { success: false, reason: RoomReason.ROOM_NOT_FOUND };
  const isMember = await roomRepository.isMember(roomId, userId);
  if (!isMember) return { success: false, reason: RoomReason.FORBIDDEN };
  return { success: true, room };
}

/**
 * Build room list with last message; fills cache in background without blocking response.
 * @param {string} userId
 * @returns {Promise<{ success: true, rooms: object[] }>}
 */
async function listMyRooms(userId) {
  const cached = await Promise.race([
    chatCache.getRecentChats(userId),
    new Promise((_, reject) => setTimeout(() => reject(new Error('cache_timeout')), CACHE_READ_TIMEOUT_MS)),
  ]).catch(() => null);
  if (cached && Array.isArray(cached) && cached.length > 0) {
    const rooms = cached.map((c) => ({ ...c.room, lastMessage: c.lastMessage || null }));
    return { success: true, rooms };
  }

  const allRooms = await roomRepository.findRoomsByMember(userId);
  const recentRooms = allRooms.slice(0, chatCache.LIMIT);
  const roomIds = recentRooms.map((r) => r._id);
  const lastMessageMap = await messageRepository.getLastMessagePerRoom(roomIds);
  const chatsWithLastMessage = recentRooms.map((room) => {
    const plain = room.toObject ? room.toObject() : room;
    return { room: plain, lastMessage: lastMessageMap.get(room._id.toString()) || null };
  });
  const rooms = chatsWithLastMessage.map((c) => ({ ...c.room, lastMessage: c.lastMessage || null }));

  setImmediate(() => fillRecentChatsCache(userId, roomIds, chatsWithLastMessage));
  return { success: true, rooms };
}

function fillRecentChatsCache(userId, roomIds, chatsWithLastMessage) {
  const topRoomIds = roomIds.slice(0, chatCache.TOP);
  Promise.all(topRoomIds.map((rid) => messageRepository.findByRoomId(rid, { limit: chatCache.TOP_MSGS })))
    .then((topLists) => {
      const messagesByRoomId = new Map();
      topRoomIds.forEach((rid, i) => messagesByRoomId.set(rid.toString(), topLists[i].reverse()));
      return chatCache.setRecentChats(userId, chatsWithLastMessage, messagesByRoomId);
    })
    .catch(() => {});
}

/**
 * Add a user to a group room by phone. Invalidates new member's room cache so they see the group.
 * @param {string} roomId
 * @param {string} adminUserId
 * @param {string} newMemberPhone
 */
async function addMemberToRoom(roomId, adminUserId, newMemberPhone) {
  const room = await roomRepository.findById(roomId);
  if (!room) return { success: false, reason: RoomReason.ROOM_NOT_FOUND };
  if (room.type !== 'group') return { success: false, reason: RoomReason.NOT_GROUP_ROOM };
  const isAdmin = await roomRepository.isAdmin(roomId, adminUserId);
  if (!isAdmin) return { success: false, reason: RoomReason.FORBIDDEN };
  const newUser = await findUserByPhone(newMemberPhone);
  if (!newUser) return { success: false, reason: RoomReason.USER_NOT_FOUND };
  const updated = await roomRepository.addMember(roomId, newUser._id, false);
  invalidateCacheForUsers([newUser._id]);
  logger.info('Member added to room', { roomId, adminUserId, newMemberPhone });
  return {
    success: true,
    room: updated,
    addedUserPhone: newMemberPhone.trim(),
    addedUserName: newUser.name || newUser.username || null,
    roomName: room.name || 'this group',
  };
}

/**
 * Remove a member from a group room. Admin only.
 * @param {string} roomId
 * @param {string} adminUserId
 * @param {string} memberIdToRemove
 */
async function removeMemberFromRoom(roomId, adminUserId, memberIdToRemove) {
  const room = await roomRepository.findById(roomId);
  if (!room) return { success: false, reason: RoomReason.ROOM_NOT_FOUND };
  if (room.type !== 'group') return { success: false, reason: RoomReason.NOT_GROUP_ROOM };
  const isAdmin = await roomRepository.isAdmin(roomId, adminUserId);
  if (!isAdmin) return { success: false, reason: RoomReason.FORBIDDEN };
  const updated = await roomRepository.removeMember(roomId, memberIdToRemove);
  logger.info('Member removed from room', { roomId, adminUserId, memberIdToRemove });
  return { success: true, room: updated };
}

module.exports = {
  createDirectRoom,
  createGroupRoom,
  getRoom,
  listMyRooms,
  addMemberToRoom,
  removeMemberFromRoom,
};
