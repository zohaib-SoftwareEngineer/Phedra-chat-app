/**
 * Application constants.
 * Single place for magic values and domain literals (SOLID: Single Responsibility).
 */
const { RoomReason, AuthReason } = require('./reasons');
const { CACHE_READ_TIMEOUT_MS } = require('./cache');

module.exports = {
  RoomReason,
  AuthReason,
  CACHE_READ_TIMEOUT_MS,
};
