const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect, authorize } = require('../middleware/auth');
const {
  createHotel, updateHotel, updateStatus, getMyHotels,
  getHotelById, getMarketplace, deleteHotel,
} = require('../controllers/hotelController');
const { uploadHotelImages } = require('../controllers/uploadController');

router.get('/', getMarketplace);
router.get('/mine', protect, authorize('owner'), getMyHotels);
router.get('/:id', getHotelById);
router.post('/', protect, authorize('owner'), createHotel);
router.put('/:id', protect, authorize('owner'), updateHotel);
router.patch('/:id/status', protect, authorize('owner', 'admin'), updateStatus);
router.post('/:id/images', protect, authorize('owner'), upload.array('images', 10), uploadHotelImages);
router.delete('/:id', protect, deleteHotel);

module.exports = router;
