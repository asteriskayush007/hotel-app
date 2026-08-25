const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // recipient
    type: {
      type: String,
      enum: [
        'NEW_OFFER',
        'OFFER_ACCEPTED',
        'OFFER_REJECTED',
        'COUNTER_OFFER',
        'NEW_MESSAGE',
        'LISTING_APPROVED',
        'LISTING_REJECTED',
      ],
      required: true,
    },
    message: { type: String, required: true },
    relatedHotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel' },
    relatedOffer: { type: mongoose.Schema.Types.ObjectId, ref: 'Offer' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
