const guestService = require('../services/guest.service');

const addGuest = async (req, res, next) => {
  try {
    const guest = await guestService.addGuest(req.user.id, req.body);
    res.status(201).json({ success: true, data: guest });
  } catch (err) { next(err); }
};

const updateGuest = async (req, res, next) => {
  try {
    const guest = await guestService.updateGuest(req.user.id, req.params.id, req.body);
    res.json({ success: true, data: guest });
  } catch (err) { next(err); }
};

const deleteGuest = async (req, res, next) => {
  try {
    await guestService.deleteGuest(req.user.id, req.params.id);
    res.json({ success: true, message: 'Guest deleted' });
  } catch (err) { next(err); }
};

const getUserGuests = async (req, res, next) => {
  try {
    const guests = await guestService.getUserGuests(req.user.id);
    res.json({ success: true, data: guests });
  } catch (err) { next(err); }
};

module.exports = { addGuest, updateGuest, deleteGuest, getUserGuests };
