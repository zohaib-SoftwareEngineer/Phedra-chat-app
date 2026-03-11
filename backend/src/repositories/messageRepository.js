/**
 * Message data access. All message persistence and queries go through this module (Single Responsibility).
 */
const mongoose = require('mongoose');
const Message = require('../models/Message');

const TYPE_TO_MESSAGE_TYPE = { text: 'text', image: 'image', file: 'file', ai: 'ai', ai_suggestion: 'ai' };

async function create(data) {
  const payload = { ...data };
  if (payload.type !== undefined) {
    payload.messageType = TYPE_TO_MESSAGE_TYPE[payload.type] || payload.messageType || 'text';
    delete payload.type;
  }
  if (!payload.messageType) payload.messageType = 'text';
  if (!payload.messageStatus) payload.messageStatus = 'sent';
  return Message.create(payload);
}

async function updateStatus(messageIds, status) {
  if (!messageIds?.length || !['sent', 'delivered', 'seen'].includes(status)) return null;
  return Message.updateMany(
    { _id: { $in: messageIds } },
    { $set: { messageStatus: status } }
  );
}

async function findByRoomId(roomId, options = {}) {
  const { limit = 50, before } = options;
  const query = { roomId };
  if (before) query.createdAt = { $lt: new Date(before) };
  return Message.find(query)
    .populate('senderId', 'name username displayName')
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
}

/** Get last message for each room (for recent chats). Returns Map roomId -> lastMessage doc. */
async function getLastMessagePerRoom(roomIds) {
  if (!roomIds || roomIds.length === 0) return new Map();
  const ids = roomIds.map((id) => (typeof id === 'string' ? new mongoose.Types.ObjectId(id) : id));
  const pipeline = [
    { $match: { roomId: { $in: ids } } },
    { $sort: { createdAt: -1 } },
    { $group: { _id: '$roomId', doc: { $first: '$$ROOT' } } },
    { $replaceRoot: { newRoot: '$doc' } },
    { $lookup: { from: 'users', localField: 'senderId', foreignField: '_id', as: 'sender', pipeline: [{ $project: { username: 1, displayName: 1 } }] } },
    { $unwind: { path: '$sender', preserveNullAndEmptyArrays: true } },
    { $addFields: { senderId: '$sender' } },
    { $project: { sender: 0 } },
  ];
  const results = await Message.aggregate(pipeline);
  const map = new Map();
  results.forEach((doc) => {
    const roomIdStr = doc.roomId ? doc.roomId.toString() : doc._id.toString();
    map.set(roomIdStr, doc);
  });
  return map;
}

module.exports = {
  create,
  findByRoomId,
  getLastMessagePerRoom,
  updateStatus,
};
