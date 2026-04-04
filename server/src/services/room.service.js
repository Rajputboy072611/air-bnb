const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createRoom = async (hotelId, data) => {
  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } });
  if (!hotel) throw new Error('Hotel not found');
  return await prisma.room.create({ data: { ...data, hotelId } });
};

const updateRoom = async (id, data) => {
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) throw new Error('Room not found');
  return await prisma.room.update({ where: { id }, data });
};

const deleteRoom = async (id) => {
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) throw new Error('Room not found');
  return await prisma.room.delete({ where: { id } });
};

const updateInventory = async (id, inventory) => {
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) throw new Error('Room not found');
  return await prisma.room.update({ where: { id }, data: { inventory } });
};

const getRoomsByHotel = async (hotelId) => {
  return await prisma.room.findMany({ where: { hotelId } });
};

module.exports = { createRoom, updateRoom, deleteRoom, updateInventory, getRoomsByHotel };
