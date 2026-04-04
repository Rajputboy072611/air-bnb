const aiService = require('../services/ai.service');

const generateTripPlan = async (req, res, next) => {
  try {
    const { destination, days, budget, travelers } = req.body;
    if (!destination || !days || !budget) {
      return res.status(400).json({ success: false, message: 'destination, days, budget required' });
    }
    const plan = await aiService.generateTripPlan({
      destination, days: parseInt(days), budget: parseInt(budget), travelers: parseInt(travelers) || 1
    });
    res.json({ success: true, data: plan });
  } catch (err) { next(err); }
};

const chat = async (req, res, next) => {
  try {
    const { message, history, context } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'message required' });
    const result = await aiService.chat({ message, history: history || [], context: context || {} });
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

module.exports = { generateTripPlan, chat };
