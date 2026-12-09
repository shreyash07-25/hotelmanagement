// In-memory sample data for TripSphere (no database).

const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

const hotels = [
  {
    id: 1,
    name: "Taj Lakeside Palace",
    location: "Udaipur, India",
    pricePerNight: 185,
    rating: 4.9,
    roomType: "Royal Lake View Suite",
    description: "A heritage palace on the shores of Lake Pichola with a rooftop restaurant and spa.",
    amenities: ["Free WiFi", "Spa", "Pool", "Breakfast"],
    image: img("photo-1566073771259-6a8506099945"),
  },
  {
    id: 2,
    name: "Ocean Breeze Resort",
    location: "Goa, India",
    pricePerNight: 95,
    rating: 4.5,
    roomType: "Deluxe Sea View Room",
    description: "Beachfront resort a short walk from the shacks of Baga, with a large pool and bar.",
    amenities: ["Beach Access", "Pool", "Free WiFi", "Bar"],
    image: img("photo-1551882547-ff40c63fe5fa"),
  },
  {
    id: 3,
    name: "Himalayan Retreat",
    location: "Manali, India",
    pricePerNight: 70,
    rating: 4.4,
    roomType: "Mountain Cottage",
    description: "Cozy wooden cottages with snow-capped views, a fireplace lounge and guided treks.",
    amenities: ["Fireplace", "Trekking", "Breakfast", "Parking"],
    image: img("photo-1520250497591-112f2f40a3f4"),
  },
  {
    id: 4,
    name: "Marina Bay Grand",
    location: "Singapore",
    pricePerNight: 260,
    rating: 4.8,
    roomType: "Executive Skyline Room",
    description: "Modern luxury tower close to the waterfront with an infinity pool and city views.",
    amenities: ["Infinity Pool", "Gym", "Free WiFi", "Concierge"],
    image: img("photo-1542314831-068cd1dbfeeb"),
  },
  {
    id: 5,
    name: "Le Petit Boutique",
    location: "Paris, France",
    pricePerNight: 220,
    rating: 4.7,
    roomType: "Classic Double Room",
    description: "Charming boutique hotel in Le Marais, minutes from the Seine and the Louvre.",
    amenities: ["Breakfast", "Free WiFi", "Bar", "Late Checkout"],
    image: img("photo-1564501049412-61c2a3083791"),
  },
  {
    id: 6,
    name: "Desert Mirage Camp",
    location: "Jaisalmer, India",
    pricePerNight: 60,
    rating: 4.3,
    roomType: "Luxury Desert Tent",
    description: "Tented camp among the Thar dunes with folk music evenings and camel safaris.",
    amenities: ["Safari", "Dinner Included", "Bonfire", "Parking"],
    image: img("photo-1445019980597-93fa8acb246c"),
  },
  {
    id: 7,
    name: "Sakura Garden Inn",
    location: "Kyoto, Japan",
    pricePerNight: 150,
    rating: 4.6,
    roomType: "Tatami Twin Room",
    description: "Traditional ryokan-style inn with a quiet garden, onsen bath and kaiseki dinners.",
    amenities: ["Onsen", "Garden", "Breakfast", "Free WiFi"],
    image: img("photo-1571896349842-33c89424de2d"),
  },
  {
    id: 8,
    name: "Santorini Blue Villas",
    location: "Santorini, Greece",
    pricePerNight: 310,
    rating: 4.9,
    roomType: "Cave Villa with Plunge Pool",
    description: "Whitewashed cliffside villas overlooking the caldera, perfect for sunset views.",
    amenities: ["Plunge Pool", "Sea View", "Breakfast", "Airport Pickup"],
    image: img("photo-1582719508461-905c673771fd"),
  },
  {
    id: 9,
    name: "Kerala Backwater Houseboat",
    location: "Alleppey, India",
    pricePerNight: 110,
    rating: 4.6,
    roomType: "Premium Houseboat Cabin",
    description: "Private houseboat cruising the backwaters with a personal chef and sundeck.",
    amenities: ["Meals Included", "Sundeck", "Guide", "AC"],
    image: img("photo-1596394516093-501ba68a0ba6"),
  },
  {
    id: 10,
    name: "Downtown Central Hotel",
    location: "New York, USA",
    pricePerNight: 240,
    rating: 4.2,
    roomType: "Standard Queen Room",
    description: "Convenient Midtown base near Times Square, subway and Broadway theaters.",
    amenities: ["Free WiFi", "Gym", "24h Desk", "Cafe"],
    image: img("photo-1578683010236-d716f9a3f461"),
  },
];

// Helper: a date `offset` days from today as YYYY-MM-DD
const dayOffset = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

const makeBooking = (n, hotelId, name, email, inOff, outOff, guests, status) => {
  const hotel = hotels.find((h) => h.id === hotelId);
  const nights = outOff - inOff;
  return {
    id: `TS-${1000 + n}`,
    hotelId,
    hotelName: hotel.name,
    travelerName: name,
    email,
    checkIn: dayOffset(inOff),
    checkOut: dayOffset(outOff),
    guests,
    nights,
    totalAmount: nights * hotel.pricePerNight,
    status,
    createdAt: new Date(Date.now() - n * 86400000).toISOString(),
  };
};

const bookings = [
  makeBooking(1, 1, "Aarav Sharma", "aarav@example.com", 10, 13, 2, "Confirmed"),
  makeBooking(2, 2, "Priya Nair", "priya@example.com", 5, 9, 3, "Confirmed"),
  makeBooking(3, 5, "Rohan Mehta", "rohan@example.com", -20, -16, 2, "Confirmed"),
  makeBooking(4, 8, "Sara Khan", "sara@example.com", 30, 35, 2, "Cancelled"),
  makeBooking(5, 7, "Vikram Singh", "vikram@example.com", -45, -40, 1, "Confirmed"),
  makeBooking(6, 3, "Ananya Rao", "ananya@example.com", 20, 23, 4, "Confirmed"),
];

module.exports = { hotels, bookings };
