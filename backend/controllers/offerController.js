const Offer = require('../models/Offer');
const Hotel = require('../models/Hotel');
const Notification = require('../models/Notification');

// POST /api/offers  (buyer only) - "Buyer submits an offer or expresses interest"
exports.createOffer = async (req, res) => {
  try {
    const { hotelId, offerAmount, message } = req.body;
    const hotel = await Hotel.findById(hotelId);
    if (!hotel || hotel.status !== 'Published') {
      return res.status(404).json({ message: 'Hotel not available for offers' });
    }

    const offer = await Offer.create({
      hotel: hotel._id,
      buyer: req.user._id,
      owner: hotel.owner,
      offerAmount,
      message,
    });

    await Notification.create({
      user: hotel.owner,
      type: 'NEW_OFFER',
      message: `New offer of ${offerAmount} received on "${hotel.hotelName}"`,
      relatedHotel: hotel._id,
      relatedOffer: offer._id,
    });

    return res.status(201).json({ offer });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to submit offer', error: err.message });
  }
};

// PATCH /api/offers/:id  (owner only) - accept / reject / counter offer
exports.respondToOffer = async (req, res) => {
  try {
    const { action, counterAmount, counterMessage } = req.body; // action: 'accept' | 'reject' | 'counter'
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    if (offer.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    let notifType, notifMsg;
    if (action === 'accept') {
      offer.status = 'Accepted';
      notifType = 'OFFER_ACCEPTED';
      notifMsg = 'Your offer has been accepted';
    } else if (action === 'reject') {
      offer.status = 'Rejected';
      notifType = 'OFFER_REJECTED';
      notifMsg = 'Your offer has been rejected';
    } else if (action === 'counter') {
      offer.status = 'Counter Offered';
      offer.counterAmount = counterAmount;
      offer.counterMessage = counterMessage;
      notifType = 'COUNTER_OFFER';
      notifMsg = `Owner sent a counter offer of ${counterAmount}`;
    } else {
      return res.status(400).json({ message: 'Invalid action' });
    }

    await offer.save();
    await Notification.create({
      user: offer.buyer,
      type: notifType,
      message: notifMsg,
      relatedHotel: offer.hotel,
      relatedOffer: offer._id,
    });

    return res.status(200).json({ offer });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to respond to offer', error: err.message });
  }
};

// PATCH /api/offers/:id/withdraw  (buyer only)
exports.withdrawOffer = async (req, res) => {
  const offer = await Offer.findById(req.params.id);
  if (!offer) return res.status(404).json({ message: 'Offer not found' });
  if (offer.buyer.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized' });
  }
  offer.status = 'Withdrawn';
  await offer.save();
  return res.status(200).json({ offer });
};

// GET /api/offers/received  (owner - "View buyer interest and offers")
exports.getReceivedOffers = async (req, res) => {
  const offers = await Offer.find({ owner: req.user._id })
    .populate('hotel', 'hotelName mainImage')
    .populate('buyer', 'fullName email mobileNumber')
    .sort({ createdAt: -1 });
  return res.status(200).json({ offers });
};

// GET /api/offers/mine  (buyer - "Track submitted offers")
exports.getMyOffers = async (req, res) => {
  const offers = await Offer.find({ buyer: req.user._id })
    .populate('hotel', 'hotelName mainImage expectedAmount')
    .sort({ createdAt: -1 });
  return res.status(200).json({ offers });
};
