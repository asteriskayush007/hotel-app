const User = require('../models/User');
const Hotel = require('../models/Hotel');
const Offer = require('../models/Offer');

// GET /api/admin/users?role=owner|buyer
exports.getUsers = async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
  return res.status(200).json({ users });
};

// PATCH /api/admin/users/:id/status  - activate/deactivate
exports.toggleUserStatus = async (req, res) => {
  const { isActive } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  return res.status(200).json({ user });
};

// GET /api/admin/hotels  - all listings, any status
exports.getAllHotels = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const hotels = await Hotel.find(filter).populate('owner', 'fullName email').sort({ createdAt: -1 });
  return res.status(200).json({ hotels });
};

// GET /api/admin/stats  - platform statistics
exports.getStats = async (req, res) => {
  const [totalUsers, totalHotels, activeListings, totalOffers] = await Promise.all([
    User.countDocuments(),
    Hotel.countDocuments(),
    Hotel.countDocuments({ status: 'Published' }),
    Offer.countDocuments(),
  ]);
  return res.status(200).json({ totalUsers, totalHotels, activeListings, totalOffers });
};

// GET /api/admin/offers?status=  - all offers across the platform (Offer & Activity Monitoring)
exports.getAllOffers = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const offers = await Offer.find(filter)
    .populate('hotel', 'hotelName')
    .populate('buyer', 'fullName email')
    .populate('owner', 'fullName email')
    .sort({ createdAt: -1 })
    .limit(200);
  return res.status(200).json({ offers });
};

// GET /api/admin/activity  - recent platform activity feed (new users, listings, offers)
exports.getActivity = async (req, res) => {
  const [recentUsers, recentHotels, recentOffers] = await Promise.all([
    User.find().select('fullName role createdAt').sort({ createdAt: -1 }).limit(10),
    Hotel.find().select('hotelName status createdAt').sort({ createdAt: -1 }).limit(10),
    Offer.find().populate('hotel', 'hotelName').select('offerAmount status createdAt hotel').sort({ createdAt: -1 }).limit(10),
  ]);

  const activity = [
    ...recentUsers.map((u) => ({
      kind: 'user',
      text: `New ${u.role} registered: ${u.fullName}`,
      date: u.createdAt,
    })),
    ...recentHotels.map((h) => ({
      kind: 'hotel',
      text: `Listing "${h.hotelName}" is ${h.status}`,
      date: h.createdAt,
    })),
    ...recentOffers.map((o) => ({
      kind: 'offer',
      text: `Offer of ₹${o.offerAmount?.toLocaleString?.() ?? o.offerAmount} on "${o.hotel?.hotelName || 'a listing'}" — ${o.status}`,
      date: o.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 20);

  return res.status(200).json({ activity });
};
