const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  startConversation, getConversations, getMessages, sendMessage,
} = require('../controllers/chatController');

router.post('/start', protect, startConversation);
router.get('/', protect, getConversations);
router.get('/:conversationId/messages', protect, getMessages);
router.post('/:conversationId/messages', protect, sendMessage);

module.exports = router;
