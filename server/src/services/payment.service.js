const { PrismaClient } = require('@prisma/client');
const { addPoints, calculatePointsForBooking } = require('./loyalty.service');
const prisma = new PrismaClient();

const initiatePayment = async (userId, bookingId) => {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new Error('Booking not found');
  if (booking.userId !== userId) throw new Error('Unauthorized');
  const payment = await prisma.payment.create({
    data: { bookingId, amount: booking.totalPrice, status: 'PENDING' },
  });
  return { payment, message: 'Payment initiated. Integrate Stripe/Razorpay here.' };
};

const capturePayment = async (bookingId, stripePaymentId) => {
  const payment = await prisma.payment.update({
    where: { bookingId },
    data: { status: 'CAPTURED', stripePaymentId },
  });
  const booking = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: 'CONFIRMED' },
  });
  // Auto add loyalty points
  const points = calculatePointsForBooking(booking.totalPrice);
  await addPoints(booking.userId, points, `Booking confirmed - ₹${booking.totalPrice}`);
  return payment;
};

module.exports = { initiatePayment, capturePayment };
