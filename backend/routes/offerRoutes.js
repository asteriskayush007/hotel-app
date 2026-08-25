const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createOffer, respondToOffer, withdrawOffer, getReceivedOffers, getMyOffers,
} = require('../controllers/offerController');

router.post('/', protect, authorize('buyer'), createOffer);
router.patch('/:id', protect, authorize('owner'), respondToOffer);
router.patch('/:id/withdraw', protect, authorize('buyer'), withdrawOffer);
router.get('/received', protect, authorize('owner'), getReceivedOffers);
router.get('/mine', protect, authorize('buyer'), getMyOffers);

module.exports = router;
