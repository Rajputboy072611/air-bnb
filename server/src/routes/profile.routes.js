const router = require('express').Router();
const { getProfile, updateProfile, getMyBookings } = require('../controllers/profile.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/', protect, getProfile);
router.put('/', protect, updateProfile);
router.get('/bookings', protect, getMyBookings);

module.exports = router;
