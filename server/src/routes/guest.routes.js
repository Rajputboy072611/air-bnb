const router = require('express').Router();
const { addGuest, updateGuest, deleteGuest, getUserGuests } = require('../controllers/guest.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/', protect, getUserGuests);
router.post('/', protect, addGuest);
router.put('/:id', protect, updateGuest);
router.delete('/:id', protect, deleteGuest);

module.exports = router;
