const mongoose = require('mongoose');
const config = require('../config');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    username: { type: String, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, unique: true, sparse: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: [config.roles.ADMIN, config.roles.USER],
      default: config.roles.USER,
    },
    displayName: { type: String, trim: true },
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    friendIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    lastSeen: { type: Date },
  },
  { timestamps: true }
);

userSchema.index({ lastSeen: 1 });

module.exports = mongoose.model('User', userSchema);
