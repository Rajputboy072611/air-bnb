const priceService = require('../services/price.service');

const predictPrice = async (req, res, next) => {
  try {
    const { roomId, checkIn, checkOut } = req.body;
    if (!roomId || !checkIn || !checkOut) {
      return res.status(400).json({ success: false, message: 'roomId, checkIn, checkOut required' });
    }
    if (new Date(checkIn) >= new Date(checkOut)) {
      return res.status(400).json({ success: false, message: 'checkOut must be after checkIn' });
    }
    const prediction = await priceService.predictPrice({ roomId, checkIn, checkOut });
    res.json({ success: true, data: prediction });
  } catch (err) { next(err); }
};

module.exports = { predictPrice };
