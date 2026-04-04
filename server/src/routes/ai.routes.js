const router = require('express').Router();
const { generateTripPlan, chat } = require('../controllers/ai.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/trip-plan', protect, generateTripPlan);
router.post('/chat', chat);

module.exports = router;
