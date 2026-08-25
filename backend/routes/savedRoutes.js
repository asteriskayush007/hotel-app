const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { saveHotel, unsaveHotel, getSavedHotels } = require('../controllers/savedController');

router.get('/', protect, authorize('buyer'), getSavedHotels);
router.post('/:hotelId', protect, authorize('buyer'), saveHotel);
router.delete('/:hotelId', protect, authorize('buyer'), unsaveHotel);

module.exports = router;
