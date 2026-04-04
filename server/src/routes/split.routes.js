const router = require('express').Router();
const { createSplit, getSplit, payShare } = require('../controllers/split.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/create', protect, createSplit);
router.get('/:bookingId', protect, getSplit);
router.patch('/pay/:token', payShare);

module.exports = router;
