const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAllHotels = async ({ search, city, country }) => {
  return await prisma.hotel.findMany({
    where: {
      isActive: true,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(city && { city: { contains: city, mode: 'insensitive' } }),
      ...(country && { country: { contains: country, mode: 'insensitive' } }),
    },
    include: { rooms: true },
  });
};

const getHotelById = async (id) => {
  const hotel = await prisma.hotel.findUnique({
    where: { id },
    include: { rooms: true },
  });
  if (!hotel) throw new Error('Hotel not found');
  return hotel;
};

const createHotel = async (data) => {
  return await prisma.hotel.create({ data });
};

const updateHotel = async (id, data) => {
  const hotel = await prisma.hotel.findUnique({ where: { id } });
  if (!hotel) throw new Error('Hotel not found');
  return await prisma.hotel.update({ where: { id }, data });
};

const deleteHotel = async (id) => {
  const hotel = await prisma.hotel.findUnique({ where: { id } });
  if (!hotel) throw new Error('Hotel not found');
  return await prisma.hotel.delete({ where: { id } });
};

const activateHotel = async (id) => {
  const hotel = await prisma.hotel.findUnique({ where: { id } });
  if (!hotel) throw new Error('Hotel not found');
  return await prisma.hotel.update({ where: { id }, data: { isActive: true } });
};

const adminGetAllHotels = async () => {
  return await prisma.hotel.findMany({ include: { rooms: true } });
};

module.exports = { getAllHotels, getHotelById, createHotel, updateHotel, deleteHotel, activateHotel, adminGetAllHotels };
