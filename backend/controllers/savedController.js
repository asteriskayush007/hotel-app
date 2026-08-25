const SavedHotel = require('../models/SavedHotel');

// POST /api/saved/:hotelId  (buyer only)
exports.saveHotel = async (req, res) => {
  try {
    const saved = await SavedHotel.findOneAndUpdate(
      { buyer: req.user._id, hotel: req.params.hotelId },
      { buyer: req.user._id, hotel: req.params.hotelId },
      { upsert: true, new: true }
    );
    return res.status(201).json({ saved });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to save hotel', error: err.message });
  }
};

// DELETE /api/saved/:hotelId  (buyer only) - remove from saved list
exports.unsaveHotel = async (req, res) => {
  await SavedHotel.findOneAndDelete({ buyer: req.user._id, hotel: req.params.hotelId });
  return res.status(200).json({ message: 'Removed from saved hotels' });
};

// GET /api/saved  (buyer only)
exports.getSavedHotels = async (req, res) => {
  const saved = await SavedHotel.find({ buyer: req.user._id }).populate('hotel');
  return res.status(200).json({ saved });
};
