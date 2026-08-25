const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

// POST /api/chat/start  - "Connect with Owner" button on Hotel Details screen
exports.startConversation = async (req, res) => {
  try {
    const { hotelId, otherUserId } = req.body;

    let conversation = await Conversation.findOne({
      hotel: hotelId,
      participants: { $all: [req.user._id, otherUserId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        hotel: hotelId,
        participants: [req.user._id, otherUserId],
      });
    }

    return res.status(200).json({ conversation });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to start conversation', error: err.message });
  }
};

// GET /api/chat  - Conversation List screen
exports.getConversations = async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .populate('participants', 'fullName role')
    .populate('hotel', 'hotelName mainImage')
    .sort({ lastMessageAt: -1, updatedAt: -1 });
  return res.status(200).json({ conversations });
};

// GET /api/chat/:conversationId/messages  - Individual Chat Screen
exports.getMessages = async (req, res) => {
  const messages = await Message.find({ conversation: req.params.conversationId })
    .populate('sender', 'fullName')
    .sort({ createdAt: 1 });
  return res.status(200).json({ messages });
};

// POST /api/chat/:conversationId/messages  - send a message
exports.sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    const conversation = await Conversation.findById(req.params.conversationId);
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      text,
      readBy: [req.user._id],
    });

    conversation.lastMessage = text;
    conversation.lastMessageAt = new Date();
    await conversation.save();

    // notify the other participant
    const recipientId = conversation.participants.find((p) => p.toString() !== req.user._id.toString());
    if (recipientId) {
      await Notification.create({
        user: recipientId,
        type: 'NEW_MESSAGE',
        message: `New message: "${text.slice(0, 50)}"`,
        relatedHotel: conversation.hotel,
      });
    }

    // NOTE: if using Socket.io, emit to the conversation room here, e.g.:
    // req.app.get('io').to(conversation._id.toString()).emit('newMessage', message);

    return res.status(201).json({ message });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to send message', error: err.message });
  }
};
