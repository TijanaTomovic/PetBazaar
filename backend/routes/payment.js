const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const { processPayment, sendStripApi } = require('../controllers/paymentController');
const { isAuthenticatedUser } = require('../middlewares/auth');

router.post('/payment/process', isAuthenticatedUser, processPayment);
router.get('/stripeapi', isAuthenticatedUser, sendStripApi);

module.exports = router;
