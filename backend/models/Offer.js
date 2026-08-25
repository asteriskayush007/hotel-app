const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema(
  {
    hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    offerAmount: { type: Number, required: true },
    message: { type: String },

    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Counter Offered', 'Withdrawn'],
      default: 'Pending',
    },

    // when owner sends a counter offer
    counterAmount: { type: Number },
    counterMessage: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Offer', offerSchema);
