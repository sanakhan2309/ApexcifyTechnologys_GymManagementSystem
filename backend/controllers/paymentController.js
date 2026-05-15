const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// @desc    Create Stripe Checkout Session
// @route   POST /api/payments/create-checkout-session
// @access  Private/Member
exports.createCheckoutSession = async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Monthly Gym Membership',
            },
            unit_amount: 5000, // $50.00
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `http://localhost:5173/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `http://localhost:5173/dashboard`,
      customer_email: req.user.email,
    });

    res.json({ id: session.id, url: session.url });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Confirm Payment
// @route   POST /api/payments/confirm
// @access  Private/Member
exports.confirmPayment = async (req, res) => {
  const { sessionId } = req.body;

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === 'paid') {
      const user = await User.findById(req.user._id);
      user.subscription.status = 'active';
      user.subscription.plan = 'Monthly';
      user.subscription.stripeId = session.id;
      await user.save();

      // Send payment confirmation email
      await sendEmail({
        email: user.email,
        subject: 'Payment Successful - Gym Membership',
        message: `Hello ${user.name},\n\nYour payment of $50.00 for the Monthly Gym Membership was successful. Your subscription is now active.\n\nThank you!`,
      });

      res.json({ message: 'Payment confirmed and subscription updated' });
    } else {
      res.status(400).json({ message: 'Payment not successful' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
