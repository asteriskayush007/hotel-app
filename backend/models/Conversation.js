const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }], // [owner, buyer]
    lastMessage: { type: String },
    lastMessageAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Conversation', conversationSchema);
