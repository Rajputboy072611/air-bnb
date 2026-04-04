const router = require('express').Router();
const axios = require('axios');

const cache = {};

router.get('/nearby', async (req, res, next) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) return res.status(400).json({ success: false, message: 'lat and lon required' });

    const cacheKey = `${parseFloat(lat).toFixed(2)}_${parseFloat(lon).toFixed(2)}`;
    if (cache[cacheKey]) return res.json({ success: true, data: cache[cacheKey] });

    const { data } = await axios.get('https://api.foursquare.com/v3/places/nearby', {
      headers: {
        Authorization: process.env.FOURSQUARE_API_KEY,
        Accept: 'application/json',
      },
      params: {
        ll: `${lat},${lon}`,
        limit: 16,
        fields: 'name,categories,distance,location,fsq_id',
      },
      timeout: 10000,
    });

    const results = data.results.map(p => ({
      id: p.fsq_id,
      name: p.name,
      type: p.categories?.[0]?.name || 'Place',
      category: p.categories?.[0]?.short_name || 'place',
      distance: p.distance < 1000 ? `${p.distance} m` : `${(p.distance/1000).toFixed(1)} km`,
      address: p.location?.formatted_address || '',
    }));

    cache[cacheKey] = results;
    res.json({ success: true, data: results });
  } catch (err) { 
    console.error('Foursquare error:', err.response?.data || err.message);
    next(err); 
  }
});

module.exports = router;
