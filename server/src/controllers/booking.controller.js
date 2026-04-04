const bookingService = require('../services/booking.service');

const initBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.initBooking(req.user.id, req.body);
    res.status(201).json({ success: true, data: booking });
  } catch (err) { next(err); }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.cancelBooking(req.user.id, req.params.id);
    res.json({ success: true, data: booking });
  } catch (err) { next(err); }
};

const getBookingStatus = async (req, res, next) => {
  try {
    const booking = await bookingService.getBookingStatus(req.user.id, req.params.id);
    res.json({ success: true, data: booking });
  } catch (err) { next(err); }
};

const getUserBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getUserBookings(req.user.id);
    res.json({ success: true, data: bookings });
  } catch (err) { next(err); }
};

const addGuests = async (req, res, next) => {
  try {
    const guests = await bookingService.addGuests(req.user.id, req.params.id, req.body.guests);
    res.json({ success: true, data: guests });
  } catch (err) { next(err); }
};

const getHotelBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getHotelBookings(req.params.hotelId);
    res.json({ success: true, data: bookings });
  } catch (err) { next(err); }
};

module.exports = { initBooking, cancelBooking, getBookingStatus, getUserBookings, addGuests, getHotelBookings };
