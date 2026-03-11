/**
 * Service layer result reasons.
 * Centralizing these supports consistent HTTP mapping and keeps controllers Open/Closed.
 */
const RoomReason = {
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  ROOM_NOT_FOUND: 'ROOM_NOT_FOUND',
  FORBIDDEN: 'FORBIDDEN',
  NOT_GROUP_ROOM: 'NOT_GROUP_ROOM',
};

const AuthReason = {
  USER_EXISTS: 'USER_EXISTS',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
};

module.exports = {
  RoomReason,
  AuthReason,
};
