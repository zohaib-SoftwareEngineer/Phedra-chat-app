const jwt = require('jsonwebtoken');
const config = require('../config');
const logger = require('../utils/logger');
const roomRepository = require('../repositories/roomRepository');
const { setIo } = require('./io');

const EVENTS = {
  USER_CONNECTED: 'user_connected',
  USER_DISCONNECTED: 'user_disconnected',
  JOIN_ROOM: 'join_room',
  LEAVE_ROOM: 'leave_room',
  SEND_MESSAGE: 'send_message',
  RECEIVE_MESSAGE: 'receive_message',
  TYPING: 'typing',
  STOP_TYPING: 'stop_typing',
  MESSAGE_SEEN: 'message_seen',
  MESSAGE_DELIVERED: 'message_delivered',
  MESSAGE_STATUS: 'message_status',
};

/** Map: socketId -> { userId, socket } */
const connectedUsers = new Map();

/** Map: roomId -> Set of socketIds */
const roomSockets = new Map();

function getIo(server) {
  const { Server } = require('socket.io');
  const socketConfig = require('../config/socket');
  const io = new Server(server, {
    cors: socketConfig.cors,
    pingTimeout: socketConfig.pingTimeout,
    pingInterval: socketConfig.pingInterval,
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    try {
      const payload = jwt.verify(token, config.jwt.secret);
      socket.userId = payload.userId;
      socket.userRole = payload.role;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  setIo(io);

  io.on('connection', (socket) => {
    const userId = socket.userId;
    connectedUsers.set(socket.id, { userId, socket });
    logger.info('Socket connected', { socketId: socket.id, userId });

    io.emit(EVENTS.USER_CONNECTED, { userId, socketId: socket.id });

    socket.on(EVENTS.JOIN_ROOM, async (roomId, cb) => {
      try {
        const isMember = await roomRepository.isMember(roomId, userId);
        if (!isMember) {
          if (typeof cb === 'function') cb({ success: false, error: 'Not a member' });
          return;
        }
        await socket.join(roomId);
        if (!roomSockets.has(roomId)) roomSockets.set(roomId, new Set());
        roomSockets.get(roomId).add(socket.id);
        if (typeof cb === 'function') cb({ success: true });
      } catch (err) {
        logger.error('join_room error', { error: err.message, roomId, userId });
        if (typeof cb === 'function') cb({ success: false, error: err.message });
      }
    });

    socket.on(EVENTS.LEAVE_ROOM, (roomId) => {
      socket.leave(roomId);
      const set = roomSockets.get(roomId);
      if (set) {
        set.delete(socket.id);
        if (set.size === 0) roomSockets.delete(roomId);
      }
    });

    socket.on(EVENTS.TYPING, (roomId) => {
      socket.to(roomId).emit(EVENTS.TYPING, { userId, roomId });
    });

    socket.on(EVENTS.STOP_TYPING, (roomId) => {
      socket.to(roomId).emit(EVENTS.STOP_TYPING, { userId, roomId });
    });

    socket.on(EVENTS.MESSAGE_SEEN, async (payload) => {
      const { roomId, messageIds } = payload || {};
      if (!roomId || !Array.isArray(messageIds) || messageIds.length === 0) return;
      try {
        const isMember = await roomRepository.isMember(roomId, userId);
        if (!isMember) return;
        socket.to(roomId).emit(EVENTS.MESSAGE_STATUS, {
          roomId,
          messageIds,
          status: 'seen',
          seenBy: userId,
        });
      } catch (err) {
        logger.error('message_seen error', { error: err.message });
      }
    });

    socket.on('disconnect', () => {
      connectedUsers.delete(socket.id);
      roomSockets.forEach((set, roomId) => {
        set.delete(socket.id);
        if (set.size === 0) roomSockets.delete(roomId);
      });
      io.emit(EVENTS.USER_DISCONNECTED, { userId, socketId: socket.id });
      logger.info('Socket disconnected', { socketId: socket.id, userId });
    });
  });

  return io;
}

function emitToRoom(io, roomId, event, data) {
  if (io) io.to(roomId).emit(event, data);
}

function emitNewMessage(io, roomId, message) {
  emitToRoom(io, roomId, EVENTS.RECEIVE_MESSAGE, message);
}

function emitMessageDelivered(io, roomId, messageIds) {
  emitToRoom(io, roomId, EVENTS.MESSAGE_STATUS, {
    roomId,
    messageIds,
    status: 'delivered',
  });
}

function getConnectedUserIds() {
  return [...new Set([...connectedUsers.values()].map((u) => u.userId))];
}

module.exports = {
  getIo,
  EVENTS,
  emitToRoom,
  emitNewMessage,
  emitMessageDelivered,
  getConnectedUserIds,
};
