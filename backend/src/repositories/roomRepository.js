/**
 * Room data access. All room persistence and queries go through this module (Single Responsibility).
 */
const mongoose = require('mongoose');
const Room = require('../models/Room');

function toObjectId(id) {
  if (!id) return null;
  if (id instanceof mongoose.Types.ObjectId) return id;
  if (mongoose.Types.ObjectId.isValid(id)) return new mongoose.Types.ObjectId(id);
  return null;
}

async function create(data) {
  return Room.create(data);
}

async function findById(id) {
  return Room.findById(id).populate('memberIds', 'name username displayName phone').populate('adminIds', 'name username displayName phone');
}

async function findDirectRoom(memberIds) {
  if (!memberIds || memberIds.length !== 2) return null;
  const ids = memberIds.map((id) => toObjectId(id)).filter(Boolean);
  if (ids.length !== 2) return null;
  return Room.findOne({
    type: 'direct',
    memberIds: { $all: ids, $size: 2 },
  }).populate('memberIds', 'name username displayName phone');
}

async function findRoomsByMember(userId) {
  const id = toObjectId(userId);
  if (!id) return [];
  return Room.find({ memberIds: id })
    .populate('memberIds', 'name username displayName phone')
    .populate('createdBy', 'name username displayName phone')
    .sort({ updatedAt: -1 });
}

async function addMember(roomId, userId, asAdmin = false) {
  const update = { $addToSet: { memberIds: userId } };
  if (asAdmin) update.$addToSet = { ...update.$addToSet, adminIds: userId };
  return Room.findByIdAndUpdate(roomId, update, { new: true })
    .populate('memberIds', 'name username displayName phone')
    .populate('adminIds', 'name username displayName');
}

async function isMember(roomId, userId) {
  const room = await Room.findById(roomId).select('memberIds').lean();
  return room && room.memberIds.some((id) => id.toString() === userId.toString());
}

async function isAdmin(roomId, userId) {
  const room = await Room.findById(roomId).select('adminIds').lean();
  return room && room.adminIds.some((id) => id.toString() === userId.toString());
}

async function touchUpdatedAt(roomId) {
  await Room.findByIdAndUpdate(roomId, { $set: { updatedAt: new Date() } });
}

async function getMemberIds(roomId) {
  const room = await Room.findById(roomId).select('memberIds').lean();
  return room ? room.memberIds : [];
}

async function removeMember(roomId, userId) {
  return Room.findByIdAndUpdate(
    roomId,
    { $pull: { memberIds: userId, adminIds: userId } },
    { new: true }
  )
    .populate('memberIds', 'name username displayName phone')
    .populate('adminIds', 'name username displayName');
}

module.exports = {
  create,
  findById,
  findDirectRoom,
  findRoomsByMember,
  addMember,
  removeMember,
  isMember,
  isAdmin,
  touchUpdatedAt,
  getMemberIds,
};
