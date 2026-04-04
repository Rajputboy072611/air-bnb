const loyaltyService = require('../services/loyalty.service');

const getMyPoints = async (req, res, next) => {
  try {
    const loyalty = await loyaltyService.getOrCreateLoyalty(req.user.id);
    res.json({ success: true, data: loyalty });
  } catch (err) { next(err); }
};

const redeemPoints = async (req, res, next) => {
  try {
    const { points } = req.body;
    const loyalty = await loyaltyService.redeemPoints(req.user.id, parseInt(points));
    res.json({ success: true, data: loyalty });
  } catch (err) { next(err); }
};

module.exports = { getMyPoints, redeemPoints };
