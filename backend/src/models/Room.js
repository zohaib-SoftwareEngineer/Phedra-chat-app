const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['direct', 'group'],
      required: true,
    },
    memberIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    adminIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: String, trim: true },
  },
  { timestamps: true }
);

roomSchema.index({ type: 1, memberIds: 1 });
roomSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Room', roomSchema);
