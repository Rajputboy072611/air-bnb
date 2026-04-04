const profileService = require('../services/profile.service');
const bookingService = require('../services/booking.service');

const getProfile = async (req, res, next) => {
  try {
    const user = await profileService.getProfile(req.user.id);
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await profileService.updateProfile(req.user.id, req.body);
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getUserBookings(req.user.id);
    res.json({ success: true, data: bookings });
  } catch (err) { next(err); }
};

module.exports = { getProfile, updateProfile, getMyBookings };
