const router = require('express').Router();
const { initiatePayment, webhookCapture } = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/initiate/:bookingId', protect, initiatePayment);
router.post('/webhook', webhookCapture);

module.exports = router;
