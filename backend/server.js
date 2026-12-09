const express = require("express");
const cors = require("cors");
const { hotels, bookings } = require("./data");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const isValidDate = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s).getTime());
const isValidEmail = (s) => typeof s === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const DAY_MS = 24 * 60 * 60 * 1000;

// 1. GET /api/hotels - all hotels
app.get("/api/hotels", (req, res) => {
  res.json(hotels);
});

// 2. GET /api/bookings - all bookings (newest first)
app.get("/api/bookings", (req, res) => {
  const sorted = [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(sorted);
});

// 3. POST /api/bookings - create a booking
app.post("/api/bookings", (req, res) => {
  const { hotelId, travelerName, email, checkIn, checkOut, guests } = req.body || {};

  const errors = [];
  if (hotelId === undefined || hotelId === null || hotelId === "") errors.push("hotelId is required");
  if (!travelerName || !String(travelerName).trim()) errors.push("travelerName is required");
  if (!email) errors.push("email is required");
  else if (!isValidEmail(email)) errors.push("email is not valid");
  if (!checkIn) errors.push("checkIn is required");
  else if (!isValidDate(checkIn)) errors.push("checkIn must be a valid date (YYYY-MM-DD)");
  if (!checkOut) errors.push("checkOut is required");
  else if (!isValidDate(checkOut)) errors.push("checkOut must be a valid date (YYYY-MM-DD)");
  const guestCount = Number(guests);
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 10) {
    errors.push("guests must be a whole number between 1 and 10");
  }
  if (errors.length) return res.status(400).json({ error: errors.join(". ") });

  const hotel = hotels.find((h) => h.id === Number(hotelId));
  if (!hotel) return res.status(404).json({ error: "Hotel not found" });

  const nights = Math.round((new Date(checkOut) - new Date(checkIn)) / DAY_MS);
  if (nights <= 0) return res.status(400).json({ error: "Check-out date must be after check-in date" });

  const today = new Date().toISOString().slice(0, 10);
  if (checkIn < today) return res.status(400).json({ error: "Check-in date cannot be in the past" });

  const nextNumber = bookings.reduce((max, b) => Math.max(max, parseInt(b.id.split("-")[1], 10)), 1000) + 1;
  const booking = {
    id: `TS-${nextNumber}`,
    hotelId: hotel.id,
    hotelName: hotel.name,
    travelerName: String(travelerName).trim(),
    email: String(email).trim(),
    checkIn,
    checkOut,
    guests: guestCount,
    nights,
    totalAmount: nights * hotel.pricePerNight,
    status: "Confirmed",
    createdAt: new Date().toISOString(),
  };
  bookings.push(booking);
  res.status(201).json(booking);
});

// 4. PUT /api/bookings/:id - cancel (or update status of) a booking
app.put("/api/bookings/:id", (req, res) => {
  const booking = bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });

  const status = (req.body && req.body.status) || "Cancelled";
  if (status !== "Cancelled") {
    return res.status(400).json({ error: "Only cancelling a booking (status: Cancelled) is supported" });
  }
  if (booking.status === "Cancelled") {
    return res.status(400).json({ error: "Booking is already cancelled" });
  }
  booking.status = "Cancelled";
  res.json(booking);
});

// Unknown routes -> JSON 404
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

// Generic error handler (e.g. malformed JSON)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 400 ? "Invalid JSON body" : "Internal server error" });
});

app.listen(PORT, () => console.log(`TripSphere API running on http://localhost:${PORT}`));
