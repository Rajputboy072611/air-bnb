const router = require('express').Router();
const { getAllHotels, getHotelById, createHotel, updateHotel, deleteHotel, activateHotel, adminGetAllHotels } = require('../controllers/hotel.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

// Customer routes
router.get('/', getAllHotels);
router.get('/:id', getHotelById);

// Admin routes
router.post('/admin', protect, restrictTo('ADMIN'), createHotel);
router.get('/admin/all', protect, restrictTo('ADMIN'), adminGetAllHotels);
router.put('/admin/:id', protect, restrictTo('ADMIN'), updateHotel);
router.delete('/admin/:id', protect, restrictTo('ADMIN'), deleteHotel);
router.patch('/admin/:id/activate', protect, restrictTo('ADMIN'), activateHotel);

module.exports = router;
