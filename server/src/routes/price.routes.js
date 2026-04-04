const router = require('express').Router();

router.post('/predict', (req, res) => {
  const { roomId, checkIn, checkOut } = req.body;
  
  const checkInDate = new Date(checkIn);
  const month = checkInDate.getMonth();
  const day = checkInDate.getDay();
  
  // Peak season logic
  const isPeakSeason = [10, 11, 0, 3, 4].includes(month);
  const isWeekend = [5, 6].includes(day);
  
  let priceChange = 0;
  let demandLevel = 'Medium';
  
  if (isPeakSeason && isWeekend) { priceChange = 20; demandLevel = 'Very High'; }
  else if (isPeakSeason) { priceChange = 10; demandLevel = 'High'; }
  else if (isWeekend) { priceChange = 5; demandLevel = 'Medium'; }
  else { priceChange = -5; demandLevel = 'Low'; }

  const basePrice = req.body.basePrice || 5000;
  const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000*60*60*24));
  const predictedPricePerNight = Math.round(basePrice * (1 + priceChange/100));

  res.json({
    success: true,
    data: {
      predictedPricePerNight,
      priceChange,
      demandLevel,
      confidence: isPeakSeason ? 'High' : 'Medium',
      totalPredictedPrice: predictedPricePerNight * nights,
      bestTimeToBook: isPeakSeason ? 'Book early — prices rising!' : 'Good time to book!',
      savingsTip: isWeekend ? 'Weekday booking saves 10-15%' : 'Great off-peak price!',
      reasoning: `${demandLevel} demand expected. ${isPeakSeason ? 'Peak season pricing.' : 'Off-season rates available.'}`
    }
  });
});

module.exports = router;
