const roomRepository = require('../repositories/roomRepository');
const messageRepository = require('../repositories/messageRepository');
const chatCache = require('../cache/chatCache');
const logger = require('../utils/logger');
const { getIo } = require('../socket/io');
const { emitNewMessage } = require('../socket/socket.handler');

async function sendMessage(roomId, senderId, content, type = 'text', metadata) {
  const isMember = await roomRepository.isMember(roomId, senderId);
  if (!isMember) return { success: false, reason: 'FORBIDDEN' };
  const msg = await messageRepository.create({
    roomId,
    senderId,
    content,
    type: type || 'text',
    messageStatus: 'sent',
    metadata: metadata || undefined,
  });
  await roomRepository.touchUpdatedAt(roomId);
  const populated = await msg.populate('senderId', 'name username displayName');
  const plain = populated.toObject ? populated.toObject() : populated;
  plain.messageType = plain.messageType || 'text';
  plain.messageStatus = plain.messageStatus || 'sent';

  logger.info('message_sent', { messageId: msg._id, roomId, senderId });

  const io = getIo();
  if (io) emitNewMessage(io, roomId, plain);

  const memberIds = await roomRepository.getMemberIds(roomId);
  for (const mid of memberIds) {
    await chatCache.invalidateRecentChatsForUser(mid.toString());
  }
  await chatCache.invalidateRoomMessages(roomId.toString());

  return { success: true, message: populated };
}

async function markMessagesSeen(roomId, userId, messageIds) {
  const isMember = await roomRepository.isMember(roomId, userId);
  if (!isMember) return { success: false, reason: 'FORBIDDEN' };
  await messageRepository.updateStatus(messageIds, 'seen');
  logger.info('message_seen', { roomId, userId, messageIds });
  return { success: true };
}

async function getMessages(roomId, userId, limit, before) {
  const isMember = await roomRepository.isMember(roomId, userId);
  if (!isMember) return { success: false, reason: 'FORBIDDEN' };

  const useCache = !before && limit <= chatCache.TOP_MSGS;
  if (useCache) {
    const cached = await chatCache.getCachedRoomMessages(roomId.toString());
    if (cached && Array.isArray(cached) && cached.length > 0) {
      return { success: true, messages: cached };
    }
  }

  const messages = await messageRepository.findByRoomId(roomId, { limit, before });
  return { success: true, messages: messages.reverse() };
}

module.exports = {
  sendMessage,
  getMessages,
  markMessagesSeen,
};
