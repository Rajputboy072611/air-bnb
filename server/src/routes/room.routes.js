const router = require('express').Router();
const { createRoom, updateRoom, deleteRoom, updateInventory, getRoomsByHotel } = require('../controllers/room.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.get('/hotel/:hotelId', protect, getRoomsByHotel);
router.post('/hotel/:hotelId', protect, restrictTo('ADMIN'), createRoom);
router.put('/:id', protect, restrictTo('ADMIN'), updateRoom);
router.delete('/:id', protect, restrictTo('ADMIN'), deleteRoom);
router.patch('/:id/inventory', protect, restrictTo('ADMIN'), updateInventory);

module.exports = router;
