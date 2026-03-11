/**
 * Room HTTP controller. Delegates to roomService and maps results to responses (Single Responsibility).
 */
const roomService = require('../services/roomService');
const userRepository = require('../repositories/userRepository');
const phoneUtils = require('../utils/phoneUtils');
const { handleServiceResult, ADD_MEMBER_REASON_MAP, REMOVE_MEMBER_REASON_MAP } = require('../helpers/responseHelper');

async function checkPhone(req, res, next) {
  try {
    const phone = req.query.phone != null ? String(req.query.phone).trim() : '';
    if (!phone) return res.status(400).json({ error: 'Query param phone required' });
    const user = await userRepository.findByPhone(phone) || await userRepository.findByPhoneDirect(phone);
    if (!user) return res.status(200).json({ found: false });
    return res.status(200).json({ found: true, userId: user._id.toString(), name: user.name || user.username });
  } catch (err) {
    next(err);
  }
}

async function createDirect(req, res, next) {
  try {
    const raw = req.body.otherUserPhone;
    const otherUserPhone = phoneUtils.normalizeForLookup(raw);
    if (!otherUserPhone) return res.status(400).json({ error: 'Phone number required' });
    const result = await roomService.createDirectRoom(req.user.userId, otherUserPhone);
    handleServiceResult(res, result, { successStatus: 201 });
  } catch (err) {
    next(err);
  }
}

async function createGroup(req, res, next) {
  try {
    const { name, topic, memberPhones } = req.body;
    const result = await roomService.createGroupRoom(req.user.userId, name, topic, memberPhones || []);
    handleServiceResult(res, result, { successStatus: 201 });
  } catch (err) {
    next(err);
  }
}

async function getRoom(req, res, next) {
  try {
    const result = await roomService.getRoom(req.params.roomId, req.user.userId);
    handleServiceResult(res, result);
  } catch (err) {
    next(err);
  }
}

async function listMyRooms(req, res, next) {
  try {
    const result = await roomService.listMyRooms(req.user.userId);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function addMember(req, res, next) {
  try {
    const { roomId } = req.params;
    const newMemberPhone = req.body.phone != null ? String(req.body.phone).trim() : '';
    if (!newMemberPhone) return res.status(400).json({ error: 'Phone required' });
    const result = await roomService.addMemberToRoom(roomId, req.user.userId, newMemberPhone);
    handleServiceResult(res, result, { reasonMap: ADD_MEMBER_REASON_MAP });
  } catch (err) {
    next(err);
  }
}

async function removeMember(req, res, next) {
  try {
    const { roomId, userId: memberIdToRemove } = req.params;
    const result = await roomService.removeMemberFromRoom(roomId, req.user.userId, memberIdToRemove);
    handleServiceResult(res, result, { reasonMap: REMOVE_MEMBER_REASON_MAP });
  } catch (err) {
    next(err);
  }
}

module.exports = { checkPhone, createDirect, createGroup, getRoom, listMyRooms, addMember, removeMember };
