const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const initBooking = async (userId, { hotelId, roomId, checkIn, checkOut, guests }) => {
  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room) throw new Error('Room not found');
  if (room.inventory < 1) throw new Error('Room not available');

  const days = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
  const totalPrice = days * room.price;

  const booking = await prisma.booking.create({
    data: {
      userId,
      hotelId,
      roomId,
      checkIn: new Date(checkIn),
      checkOut: new Date(checkOut),
      totalPrice,
      status: 'PENDING',
    },
  });

  await prisma.room.update({ where: { id: roomId }, data: { inventory: room.inventory - 1 } });

  return booking;
};

const cancelBooking = async (userId, bookingId) => {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new Error('Booking not found');
  if (booking.userId !== userId) throw new Error('Unauthorized');
  if (booking.status === 'CANCELLED') throw new Error('Already cancelled');

  await prisma.room.update({ where: { id: booking.roomId }, data: { inventory: { increment: 1 } } });

  return await prisma.booking.update({ where: { id: bookingId }, data: { status: 'CANCELLED' } });
};

const getBookingStatus = async (userId, bookingId) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { hotel: true, room: true, guests: true, payment: true },
  });
  if (!booking) throw new Error('Booking not found');
  if (booking.userId !== userId) throw new Error('Unauthorized');
  return booking;
};

const getUserBookings = async (userId) => {
  return await prisma.booking.findMany({
    where: { userId },
    include: { hotel: true, room: true, guests: true, payment: true },
  });
};

const getHotelBookings = async (hotelId) => {
  return await prisma.booking.findMany({
    where: { hotelId },
    include: { user: true, room: true, guests: true, payment: true },
  });
};

const addGuests = async (userId, bookingId, guests) => {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new Error('Booking not found');
  if (booking.userId !== userId) throw new Error('Unauthorized');

  const created = await Promise.all(
    guests.map((g) =>
      prisma.guest.create({ data: { ...g, userId, bookingId } })
    )
  );
  return created;
};

module.exports = { initBooking, cancelBooking, getBookingStatus, getUserBookings, getHotelBookings, addGuests };
