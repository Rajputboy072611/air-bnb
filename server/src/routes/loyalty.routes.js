const router = require('express').Router();
const { getMyPoints, redeemPoints } = require('../controllers/loyalty.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/', protect, getMyPoints);
router.post('/redeem', protect, redeemPoints);

module.exports = router;
