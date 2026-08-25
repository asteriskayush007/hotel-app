const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getUsers, toggleUserStatus, getAllHotels, getStats, getAllOffers, getActivity,
} = require('../controllers/adminController');

router.use(protect, authorize('admin'));

router.get('/users', getUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/hotels', getAllHotels);
router.get('/stats', getStats);
router.get('/offers', getAllOffers);
router.get('/activity', getActivity);

module.exports = router;
