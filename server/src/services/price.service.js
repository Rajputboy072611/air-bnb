const Groq = require('groq-sdk');
const { PrismaClient } = require('@prisma/client');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const prisma = new PrismaClient();

const predictPrice = async ({ roomId, checkIn, checkOut }) => {
  const room = await prisma.room.findUnique({
    where: { id: roomId },
    include: {
      hotel: true,
      bookings: {
        where: { status: { not: 'CANCELLED' } },
        select: { checkIn: true, checkOut: true, totalPrice: true, createdAt: true }
      }
    }
  });

  if (!room) throw { status: 404, message: 'Room not found' };

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));

  // Real demand calculation from actual bookings
  const totalBookings = room.bookings.length;
  const recentBookings = room.bookings.filter(b => {
    const diff = (new Date() - new Date(b.createdAt)) / (1000 * 60 * 60 * 24);
    return diff <= 30;
  }).length;

  // Check if dates overlap with existing bookings
  const overlappingBookings = room.bookings.filter(b => {
    const bIn = new Date(b.checkIn);
    const bOut = new Date(b.checkOut);
    return checkInDate < bOut && checkOutDate > bIn;
  }).length;

  const demandScore = Math.min(100, (recentBookings * 10) + (overlappingBookings * 20));

  const prompt = `You are a hotel pricing AI. Analyze this data and predict optimal price.

Room Data:
- Room: ${room.name} (${room.type})
- Hotel: ${room.hotel.name}, ${room.hotel.city}
- Base Price: ₹${room.price}/night
- Capacity: ${room.capacity} persons
- Total historical bookings: ${totalBookings}
- Bookings in last 30 days: ${recentBookings}
- Demand score (0-100): ${demandScore}
- Overlapping bookings for requested dates: ${overlappingBookings}

Requested Stay:
- Check-in: ${checkIn} (${checkInDate.toLocaleDateString('en-IN', { weekday: 'long' })})
- Check-out: ${checkOut}
- Nights: ${nights}
- Month: ${checkInDate.toLocaleDateString('en-IN', { month: 'long' })}
- Season: ${getIndianSeason(checkInDate)}

Return ONLY a JSON object with this exact structure:
{
  "predictedPricePerNight": number,
  "totalPredictedPrice": number,
  "confidence": "High" or "Medium" or "Low",
  "demandLevel": "Very High" or "High" or "Medium" or "Low",
  "priceChange": number (percentage change from base price, can be negative),
  "reasoning": "2-3 sentence explanation",
  "bestTimeToBook": "short advice string",
  "savingsTip": "money saving tip"
}`;

  const completion = await groq.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.3,
    max_tokens: 800,
  });

  const text = completion.choices[0]?.message?.content || '';
  const clean = text.replace(/```json|```/g, '').trim();
  const prediction = JSON.parse(clean);

  return {
    ...prediction,
    roomName: room.name,
    roomType: room.type,
    hotelName: room.hotel.name,
    city: room.hotel.city,
    basePricePerNight: room.price,
    nights,
    checkIn,
    checkOut,
    demandScore
  };
};

const getIndianSeason = (date) => {
  const month = date.getMonth() + 1;
  if ([12, 1, 2].includes(month)) return 'Peak Winter Season';
  if ([3, 4, 5].includes(month)) return 'Summer Season';
  if ([6, 7, 8, 9].includes(month)) return 'Monsoon Season';
  return 'Post-Monsoon Season';
};

module.exports = { predictPrice };
