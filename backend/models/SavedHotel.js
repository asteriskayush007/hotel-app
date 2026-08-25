const mongoose = require('mongoose');

const savedHotelSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
  },
  { timestamps: true }
);

savedHotelSchema.index({ buyer: 1, hotel: 1 }, { unique: true }); // prevent duplicate saves

module.exports = mongoose.model('SavedHotel', savedHotelSchema);
