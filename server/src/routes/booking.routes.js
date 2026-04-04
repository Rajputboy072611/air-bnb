const router = require('express').Router();
const { initBooking, cancelBooking, getBookingStatus, getUserBookings, addGuests, getHotelBookings } = require('../controllers/booking.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.post('/init', protect, initBooking);
router.get('/', protect, getUserBookings);
router.get('/:id', protect, getBookingStatus);
router.patch('/:id/cancel', protect, cancelBooking);
router.post('/:id/guests', protect, addGuests);

// Admin
router.get('/admin/hotel/:hotelId', protect, restrictTo('ADMIN'), getHotelBookings);

module.exports = router;
