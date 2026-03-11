/**
 * Prototype AI Agent: returns hardcoded suggestions based on keywords.
 * In production this would call an LLM API.
 */
const logger = require('../utils/logger');

const HUNZA_TRIP = `Trip Plan Suggestion – Hunza

• Travel from Lahore to Hunza via flight or road
• Book hotel in Karimabad
• Visit Altit Fort and Baltit Fort
• Try local Hunza cuisine
• Hire a local tour guide for sightseeing`;

const RESTAURANT_SUGGESTIONS = `Restaurant suggestions:

• Traditional Pakistani restaurants – try local karahi and daal
• Local street food – chaat, gol gappay, and fresh juices
• Popular tourist dining places – Karimabad cafes with valley views`;

const PHRASES = {
  hunza: [HUNZA_TRIP],
  trip: [
    HUNZA_TRIP,
    'Suggested roadmap: Day 1 – Arrival & local market. Day 2 – Main landmarks. Day 3 – Traditional sites with a local guide. Day 4 – Departure.',
    'I can help with ticket reservation: consider booking trains/flights 2–4 weeks ahead. For local guides, use "hire a guide" in the app.',
    'For traditional places, I suggest hiring a local guide for a half-day tour. Would you like me to add "Find local guide" to your plan?',
  ],
  restaurant: [RESTAURANT_SUGGESTIONS],
  event: [
    'Event checklist: (1) Set date & venue (2) Create invite list (3) Book catering (4) Arrange transport if needed (5) Send reminders 1 week before.',
    'For organizing an event, start with a simple poll in this room to agree on date and time, then I can help with the rest of the roadmap.',
    'I suggest creating a shared checklist in this room: Venue, Catering, Invitations, Music/Entertainment. Should I add more items?',
  ],
  ticket: [
    'Book tickets early for better prices. For flights use 2–3 months ahead; for trains 2–4 weeks. I can remind the group to book if you set a date.',
    'Reservation tip: always confirm cancellation policy. For group bookings, consider one person as lead booker and others reimburse.',
  ],
  guide: [
    'For visiting traditional places, hiring a local guide is recommended. Options: half-day (4h) or full-day (8h). I can add "Hire guide" to your trip roadmap.',
    'Local guide suggestions: check reviews, agree on language and itinerary in advance. Typical rate is per half-day or full-day.',
  ],
  roadmap: [
    'Roadmap template: (1) Destination & dates (2) Transport & tickets (3) Accommodation (4) Daily activities (5) Local guide for cultural sites (6) Backup plan.',
    'I can outline a day-by-day roadmap. Reply with your destination and number of days, and I’ll suggest a draft plan.',
  ],
  default: [
    'I’m your event and trip assistant. Ask about: trip planning, roadmaps, ticket reservation, or hiring a guide for traditional places.',
    'Try: "Plan a trip to [place]", "Organize an event", "Book tickets", or "Hire a guide for traditional visit".',
  ],
};

const KEYWORDS = [
  { keys: ['hunza'], category: 'hunza' },
  { keys: ['restaurant', 'restaurants', 'food', 'dining', 'eat'], category: 'restaurant' },
  { keys: ['trip', 'travel', 'vacation', 'visit', 'destination', 'plan trip'], category: 'trip' },
  { keys: ['event', 'organize', 'meeting', 'party', 'gathering'], category: 'event' },
  { keys: ['ticket', 'reservation', 'book', 'booking'], category: 'ticket' },
  { keys: ['guide', 'local guide', 'hire', 'traditional place', 'cultural'], category: 'guide' },
  { keys: ['roadmap', 'plan', 'itinerary', 'schedule'], category: 'roadmap' },
];

function matchCategory(text) {
  const lower = (text || '').toLowerCase();
  for (const { keys, category } of KEYWORDS) {
    if (keys.some((k) => lower.includes(k))) return category;
  }
  return 'default';
}

function getRandomSuggestion(category) {
  const list = PHRASES[category] || PHRASES.default;
  return list[Math.floor(Math.random() * list.length)];
}

async function getSuggestion(userMessage) {
  const category = matchCategory(userMessage);
  const suggestion = getRandomSuggestion(category);
  logger.info('ai_assistant_used', { category, length: suggestion.length });
  return { success: true, suggestion, category };
}

module.exports = {
  getSuggestion,
  PHRASES,
  matchCategory,
};
