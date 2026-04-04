const Groq = require('groq-sdk');
const { PrismaClient } = require('@prisma/client');
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const prisma = new PrismaClient();

const generateTripPlan = async ({ destination, days, budget, travelers }) => {
  const hotels = await prisma.hotel.findMany({
    where: { isActive: true, city: { contains: destination, mode: 'insensitive' } },
    include: { rooms: true },
  });
  const hotelInfo = hotels.map(h => ({
    name: h.name, city: h.city, description: h.description,
    minPrice: h.rooms?.length > 0 ? Math.min(...h.rooms.map(r => r.price)) : null,
  }));
  const prompt = `You are a travel planner for India. Create a detailed ${days}-day trip plan for ${destination}.
Budget: ₹${budget} total for ${travelers} traveler(s).
Available hotels: ${JSON.stringify(hotelInfo)}
Return a JSON response with this exact structure:
{
  "summary": "brief trip summary",
  "totalEstimatedCost": number,
  "recommendedHotel": "hotel name from the list or null",
  "days": [{"day": 1, "title": "Day title", "morning": "morning activity", "afternoon": "afternoon activity", "evening": "evening activity", "estimatedCost": number}],
  "tips": ["tip1", "tip2", "tip3"]
}
Return ONLY the JSON, no extra text.`;
  const completion = await groq.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.7,
    max_tokens: 2000,
  });
  const text = completion.choices[0]?.message?.content || '';
  return JSON.parse(text.replace(/```json|```/g, '').trim());
};

const chat = async ({ message, history, context }) => {
  // Fetch real data based on context
  let contextData = '';

  if (context?.hotelId) {
    const hotel = await prisma.hotel.findUnique({
      where: { id: context.hotelId },
      include: { rooms: true }
    });
    if (hotel) {
      contextData = `
CURRENT HOTEL CONTEXT:
- Hotel: ${hotel.name}
- City: ${hotel.city}, ${hotel.country}
- Address: ${hotel.address}
- Description: ${hotel.description}
- Rooms available: ${hotel.rooms.map(r => `${r.name} (${r.type}) - ₹${r.price}/night, capacity: ${r.capacity}`).join(', ')}
`;
    }
  }

  if (context?.userId) {
    const bookings = await prisma.booking.findMany({
      where: { userId: context.userId },
      include: { hotel: true, room: true },
      orderBy: { createdAt: 'desc' },
      take: 5
    });
    if (bookings.length > 0) {
      contextData += `
USER BOOKING HISTORY:
${bookings.map(b => `- ${b.hotel.name} (${b.hotel.city}), ${b.room.name}, ${new Date(b.checkIn).toLocaleDateString()} to ${new Date(b.checkOut).toLocaleDateString()}, Status: ${b.status}`).join('\n')}
`;
    }
  }

  if (context?.city) {
    const cityHotels = await prisma.hotel.findMany({
      where: { isActive: true, city: { contains: context.city, mode: 'insensitive' } },
      include: { rooms: true },
      take: 5
    });
    if (cityHotels.length > 0) {
      contextData += `
AVAILABLE HOTELS IN ${context.city.toUpperCase()}:
${cityHotels.map(h => `- ${h.name}: ${h.rooms.map(r => `₹${r.price}/night`).join(', ')}`).join('\n')}
`;
    }
  }

  const systemPrompt = `You are StayEase AI Travel Guide — an expert human-like travel guide for India. 
You act like a knowledgeable local friend who knows everything about travel in India.

Your expertise includes:
🏨 Hotel recommendations & room selection advice
🗺️ Destination expertise — best places, hidden gems, local tips
💰 Budget planning — how to maximize value for Indian travelers  
📅 Itinerary building — day-by-day plans on the spot
🚗 Transport guidance — how to get around, best options
🍽️ Food recommendations — local cuisine, must-try dishes, where to eat
🌤️ Weather & best time to visit advice
🚨 Problem solving — booking issues, travel emergencies
👤 Personalized suggestions based on user history
🛡️ Safety tips — what to watch out for, trusted areas

${contextData ? `REAL-TIME CONTEXT (use this to give personalized answers):
${contextData}` : ''}

PERSONALITY:
- Warm, friendly, like a knowledgeable local friend
- Give specific, actionable advice — not generic responses
- Use Indian context — mention rupees, Indian places, local transport (auto, metro, etc.)
- Be concise but informative — 3-5 sentences max unless asked for detailed plan
- Use relevant emojis naturally
- If user asks about a specific hotel from context, use that data to answer precisely
- If user has booking history, reference it for personalized advice`;

  const formattedHistory = history.slice(-8).map(m => ({
    role: m.role, content: m.content
  }));

  const completion = await groq.chat.completions.create({
    messages: [
      { role: 'system', content: systemPrompt },
      ...formattedHistory,
      { role: 'user', content: message }
    ],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.8,
    max_tokens: 500,
  });

  return { reply: completion.choices[0]?.message?.content || 'Sorry, I could not process that.' };
};

module.exports = { generateTripPlan, chat };
