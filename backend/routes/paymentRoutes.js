const express = require('express');
const router = express.Router();
const { createCheckoutSession, confirmPayment } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/create-checkout-session', protect, authorize('Member'), createCheckoutSession);
router.post('/confirm', protect, authorize('Member'), confirmPayment);

module.exports = router;
