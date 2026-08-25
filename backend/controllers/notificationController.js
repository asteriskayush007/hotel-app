const Notification = require('../models/Notification');

// GET /api/notifications
exports.getNotifications = async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  return res.status(200).json({ notifications });
};

// PATCH /api/notifications/:id/read
exports.markAsRead = async (req, res) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { new: true }
  );
  return res.status(200).json({ notification: notif });
};

// PATCH /api/notifications/read-all
exports.markAllAsRead = async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  return res.status(200).json({ message: 'All notifications marked as read' });
};
