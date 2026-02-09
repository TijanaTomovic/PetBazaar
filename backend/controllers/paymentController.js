const catchAsyncError = require('../middlewares/catchAsyncErrors')

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)


//stripe payment api v1 payment process

exports.processPayment = catchAsyncError(async (req, res, next) => {

    console.log('Primljen zahtev za procesiranje plaćanja:', req.body);

    const paymentIntent = await stripe.paymentIntents.create({
        amount: req.body.amount,
        currency: 'usd',
        metadata: { integration_check: 'accept_a_payment' },
    });

    console.log('Kreiran paymentIntent:', paymentIntent);

    res.status(200).json({
        success: true,
        client_secret: paymentIntent.client_secret,
    });
});

//send stripe api key api v1 stripeapi
exports.sendStripApi = catchAsyncError(async (req, res, next) => {

    console.log('Stripe API Key:', process.env.STRIPE_API_KEY); 

       res.status(200).json({
        stripeApiKey: process.env.STRIPE_API_KEY
    })
})