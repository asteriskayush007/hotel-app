const Hotel = require('../models/Hotel');
const Image = require('../models/Image');

// POST /api/hotels  (owner only)
exports.createHotel = async (req, res) => {
  try {
    const hotel = await Hotel.create({ ...req.body, owner: req.user._id });
    return res.status(201).json({ hotel });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create listing', error: err.message });
  }
};

// PUT /api/hotels/:id  (owner only, must own the listing)
exports.updateHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    if (hotel.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this listing' });
    }

    Object.assign(hotel, req.body);
    await hotel.save();
    return res.status(200).json({ hotel });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update listing', error: err.message });
  }
};

// PATCH /api/hotels/:id/status  (owner: draft<->pending/publish/unpublish, admin: approve/reject etc.)
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Draft', 'Pending Review', 'Published', 'Rejected', 'Inactive', 'Sold or Closed'];
    if (!validStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });

    const isOwner = hotel.owner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    hotel.status = status;
    await hotel.save();
    return res.status(200).json({ hotel });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update status', error: err.message });
  }
};

// GET /api/hotels/mine  (owner only - "My Hotel Listings")
exports.getMyHotels = async (req, res) => {
  const hotels = await Hotel.find({ owner: req.user._id }).sort({ createdAt: -1 });
  return res.status(200).json({ hotels });
};

// GET /api/hotels/:id
exports.getHotelById = async (req, res) => {
  const hotel = await Hotel.findById(req.params.id).populate('owner', 'fullName businessName email');
  if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
  return res.status(200).json({ hotel });
};

// GET /api/hotels  -> Marketplace: only Published listings, with search & filters (section 8, 9)
exports.getMarketplace = async (req, res) => {
  try {
    const {
      city, state, hotelType, minPrice, maxPrice, dealType,
      minRooms, maxRooms, facilities, keyword, page = 1, limit = 10,
    } = req.query;

    const filter = { status: 'Published' };
    if (city) filter.city = new RegExp(city, 'i');
    if (state) filter.state = new RegExp(state, 'i');
    if (hotelType) filter.hotelType = new RegExp(`^${hotelType}$`, 'i');
    if (dealType) filter.dealType = dealType;
    if (minRooms || maxRooms) {
      filter.totalRooms = {};
      if (minRooms) filter.totalRooms.$gte = Number(minRooms);
      if (maxRooms) filter.totalRooms.$lte = Number(maxRooms);
    }
    if (minPrice || maxPrice) {
      filter.expectedAmount = {};
      if (minPrice) filter.expectedAmount.$gte = Number(minPrice);
      if (maxPrice) filter.expectedAmount.$lte = Number(maxPrice);
    }
    // facilities: comma-separated keys, each maps to a boolean field that must be true
    if (facilities) {
      const facilityMap = {
        parking: 'parkingAvailable',
        restaurant: 'restaurantAvailable',
        banquet: 'banquetHallAvailable',
        pool: 'swimmingPoolAvailable',
      };
      String(facilities)
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean)
        .forEach((f) => {
          if (facilityMap[f]) filter[facilityMap[f]] = true;
        });
    }
    if (keyword) {
      filter.$or = [
        { hotelName: new RegExp(keyword, 'i') },
        { shortDescription: new RegExp(keyword, 'i') },
        { detailedDescription: new RegExp(keyword, 'i') },
      ];
    }

    const hotels = await Hotel.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Hotel.countDocuments(filter);

    return res.status(200).json({ hotels, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch marketplace', error: err.message });
  }
};

// DELETE /api/hotels/:id
exports.deleteHotel = async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
  const isOwner = hotel.owner.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') return res.status(403).json({ message: 'Not authorized' });

  // clean up the listing's images stored in MongoDB so we don't leave orphans
  await Image.deleteMany({ hotel: hotel._id });
  await hotel.deleteOne();
  return res.status(200).json({ message: 'Listing removed' });
};
