const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const addGuest = async (userId, data) => {
  return await prisma.guest.create({ data: { ...data, userId } });
};

const updateGuest = async (userId, id, data) => {
  const guest = await prisma.guest.findUnique({ where: { id } });
  if (!guest) throw new Error('Guest not found');
  if (guest.userId !== userId) throw new Error('Unauthorized');
  return await prisma.guest.update({ where: { id }, data });
};

const deleteGuest = async (userId, id) => {
  const guest = await prisma.guest.findUnique({ where: { id } });
  if (!guest) throw new Error('Guest not found');
  if (guest.userId !== userId) throw new Error('Unauthorized');
  return await prisma.guest.delete({ where: { id } });
};

const getUserGuests = async (userId) => {
  return await prisma.guest.findMany({ where: { userId } });
};

module.exports = { addGuest, updateGuest, deleteGuest, getUserGuests };
