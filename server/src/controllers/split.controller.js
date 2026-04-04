const splitService = require('../services/split.service');

const createSplit = async (req, res, next) => {
  try {
    const { bookingId, participants } = req.body;
    if (!bookingId || !participants || participants.length < 2) {
      return res.status(400).json({ success: false, message: 'bookingId and minimum 2 participants required' });
    }
    const split = await splitService.createSplitBooking({ bookingId, participants });
    res.json({ success: true, data: split });
  } catch (err) { next(err); }
};

const getSplit = async (req, res, next) => {
  try {
    const split = await splitService.getSplitBooking(req.params.bookingId);
    res.json({ success: true, data: split });
  } catch (err) { next(err); }
};

const payShare = async (req, res, next) => {
  try {
    const updated = await splitService.markParticipantPaid(req.params.token);
    res.json({ success: true, data: updated, message: 'Payment marked successful!' });
  } catch (err) { next(err); }
};

module.exports = { createSplit, getSplit, payShare };
