/**
 * Maps service layer results to HTTP responses.
 * Keeps controllers thin and Open/Closed for new failure reasons (SOLID).
 */

const { RoomReason } = require('../constants');

/** Reason → HTTP status and client message for generic room operations */
const ROOM_REASON_MAP = {
  [RoomReason.USER_NOT_FOUND]: { status: 404, message: 'User not found. They must sign up with this phone first.' },
  [RoomReason.ROOM_NOT_FOUND]: { status: 404, message: 'Room not found' },
  [RoomReason.FORBIDDEN]: { status: 403, message: 'Not a member' },
  [RoomReason.NOT_GROUP_ROOM]: { status: 400, message: 'Only group rooms support this action' },
};

/** For addMember: FORBIDDEN and NOT_GROUP_ROOM have specific copy */
const ADD_MEMBER_REASON_MAP = {
  ...ROOM_REASON_MAP,
  [RoomReason.FORBIDDEN]: { status: 403, message: 'Only room admins can add members' },
  [RoomReason.NOT_GROUP_ROOM]: { status: 400, message: 'Only group rooms support adding members' },
};

/** For removeMember */
const REMOVE_MEMBER_REASON_MAP = {
  ...ROOM_REASON_MAP,
  [RoomReason.FORBIDDEN]: { status: 403, message: 'Only room admins can remove members' },
  [RoomReason.NOT_GROUP_ROOM]: { status: 400, message: 'Only group rooms support removing members' },
};

/**
 * Send a successful service result.
 * @param {import('express').Response} res
 * @param {{ success: true, [key: string]: unknown }} result
 * @param {number} [status=200]
 */
function sendSuccess(res, result, status = 200) {
  res.status(status).json(result);
}

/**
 * Send a failed service result using a reason map.
 * @param {import('express').Response} res
 * @param {{ success: false, reason: string }} result
 * @param {Record<string, { status: number, message?: string }>} [reasonMap]
 */
function sendFailure(res, result, reasonMap = ROOM_REASON_MAP) {
  const mapping = reasonMap[result.reason] || { status: 400, message: result.reason };
  res.status(mapping.status).json({ error: mapping.message });
}

/**
 * Handle a service result: success → sendSuccess, failure → sendFailure.
 * @param {import('express').Response} res
 * @param {{ success: boolean, reason?: string }} result
 * @param {{ successStatus?: number, reasonMap?: Record<string, { status: number, message?: string }> }} [options]
 */
function handleServiceResult(res, result, options = {}) {
  const { successStatus = 200, reasonMap = ROOM_REASON_MAP } = options;
  if (result.success) {
    sendSuccess(res, result, successStatus);
    return;
  }
  sendFailure(res, result, reasonMap);
}

module.exports = {
  sendSuccess,
  sendFailure,
  handleServiceResult,
  ROOM_REASON_MAP,
  ADD_MEMBER_REASON_MAP,
  REMOVE_MEMBER_REASON_MAP,
};
