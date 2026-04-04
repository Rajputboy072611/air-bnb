const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const prisma = new PrismaClient();

router.get('/summary', protect, restrictTo('ADMIN'), async (req, res, next) => {
  try {
    const [totalHotels, totalBookings, totalUsers, bookings] = await Promise.all([
      prisma.hotel.count({ where: { isActive: true } }),
      prisma.booking.count(),
      prisma.user.count(),
      prisma.booking.findMany({
        include: { hotel: true, room: true },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const totalRevenue = bookings
      .filter(b => b.status !== 'CANCELLED')
      .reduce((sum, b) => sum + b.totalPrice, 0);

    const monthlyRevenue = {};
    bookings.forEach(b => {
      const month = new Date(b.createdAt).toLocaleString('default', { month: 'short', year: '2-digit' });
      if (!monthlyRevenue[month]) monthlyRevenue[month] = { revenue: 0, bookings: 0 };
      monthlyRevenue[month].revenue += b.totalPrice;
      monthlyRevenue[month].bookings += 1;
    });

    const hotelPerformance = {};
    bookings.forEach(b => {
      const name = b.hotel?.name || 'Unknown';
      if (!hotelPerformance[name]) hotelPerformance[name] = { revenue: 0, bookings: 0 };
      hotelPerformance[name].revenue += b.totalPrice;
      hotelPerformance[name].bookings += 1;
    });

    res.json({
      success: true,
      data: {
        totalHotels,
        totalBookings,
        totalUsers,
        totalRevenue,
        monthlyRevenue: Object.entries(monthlyRevenue).map(([month, data]) => ({ month, ...data })),
        hotelPerformance: Object.entries(hotelPerformance).map(([name, data]) => ({ name, ...data })),
        recentBookings: bookings.slice(0, 10),
      }
    });
  } catch (err) { next(err); }
});

module.exports = router;
