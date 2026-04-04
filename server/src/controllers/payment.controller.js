const paymentService = require('../services/payment.service');

const initiatePayment = async (req, res, next) => {
  try {
    const result = await paymentService.initiatePayment(req.user.id, req.params.bookingId);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

const webhookCapture = async (req, res, next) => {
  try {
    const { bookingId, stripePaymentId } = req.body;
    const payment = await paymentService.capturePayment(bookingId, stripePaymentId);
    res.json({ success: true, data: payment });
  } catch (err) { next(err); }
};

module.exports = { initiatePayment, webhookCapture };
