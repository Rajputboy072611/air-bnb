const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createSplitBooking = async ({ bookingId, participants }) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { room: true, hotel: true }
  });
  if (!booking) throw { status: 404, message: 'Booking not found' };

  const totalAmount = booking.totalPrice;
  const shareAmount = totalAmount / participants.length;

  const splitBooking = await prisma.splitBooking.create({
    data: {
      bookingId,
      totalAmount,
      participants: {
        create: participants.map(p => ({
          name: p.name,
          email: p.email,
          shareAmount: Math.round(shareAmount * 100) / 100,
        }))
      }
    },
    include: { participants: true }
  });

  return splitBooking;
};

const getSplitBooking = async (bookingId) => {
  const split = await prisma.splitBooking.findUnique({
    where: { bookingId },
    include: {
      participants: true,
      booking: { include: { room: true, hotel: true } }
    }
  });
  if (!split) throw { status: 404, message: 'Split booking not found' };
  return split;
};

const markParticipantPaid = async (token) => {
  const participant = await prisma.splitParticipant.findUnique({ where: { token } });
  if (!participant) throw { status: 404, message: 'Invalid payment link' };
  if (participant.isPaid) throw { status: 400, message: 'Already paid' };

  const updated = await prisma.splitParticipant.update({
    where: { token },
    data: { isPaid: true, paidAt: new Date() },
    include: { splitBooking: { include: { participants: true } } }
  });

  // Check if all paid
  const allPaid = updated.splitBooking.participants.every(p => p.isPaid);
  if (allPaid) {
    await prisma.booking.update({
      where: { id: updated.splitBooking.bookingId },
      data: { status: 'CONFIRMED' }
    });
  }

  return updated;
};

module.exports = { createSplitBooking, getSplitBooking, markParticipantPaid };
