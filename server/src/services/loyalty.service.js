const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getOrCreateLoyalty = async (userId) => {
  let loyalty = await prisma.loyaltyPoints.findUnique({
    where: { userId },
    include: { history: { orderBy: { createdAt: 'desc' }, take: 10 } }
  });
  if (!loyalty) {
    loyalty = await prisma.loyaltyPoints.create({
      data: { userId },
      include: { history: true }
    });
  }
  return loyalty;
};

const addPoints = async (userId, points, description) => {
  const loyalty = await getOrCreateLoyalty(userId);
  const updated = await prisma.loyaltyPoints.update({
    where: { userId },
    data: {
      points: { increment: points },
      history: {
        create: { points, type: 'EARNED', description }
      }
    },
    include: { history: { orderBy: { createdAt: 'desc' }, take: 10 } }
  });
  return updated;
};

const redeemPoints = async (userId, points) => {
  const loyalty = await getOrCreateLoyalty(userId);
  if (loyalty.points < points) throw { status: 400, message: 'Insufficient points' };
  const updated = await prisma.loyaltyPoints.update({
    where: { userId },
    data: {
      points: { decrement: points },
      history: {
        create: { points: -points, type: 'REDEEMED', description: 'Points redeemed for discount' }
      }
    },
    include: { history: { orderBy: { createdAt: 'desc' }, take: 10 } }
  });
  return updated;
};

const calculatePointsForBooking = (totalPrice) => Math.floor(totalPrice / 100);

module.exports = { getOrCreateLoyalty, addPoints, redeemPoints, calculatePointsForBooking };
