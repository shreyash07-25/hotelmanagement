# TripSphere

A simple travel and hotel booking app.

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide icons
- **Backend:** Node.js + Express (in-memory data, no database)

## Prerequisites
Node.js 18+ and npm.

## Installation
```bash
cd backend && npm install
cd ../frontend && npm install
```

## Running (two terminals)

**Backend** (http://localhost:5000)
```bash
cd backend
npm start
```

**Frontend** (http://localhost:3000)
```bash
cd frontend
npm run dev
```
Open http://localhost:3000 — it redirects to the Dashboard.

Production build of the frontend: `npm run build && npm start` (inside `frontend/`).

If the backend runs on a different URL, copy `frontend/.env.local.example` to `frontend/.env.local` and edit `NEXT_PUBLIC_API_URL`.

## API (exactly four endpoints)
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/hotels` | List all hotels |
| GET | `/api/bookings` | List all bookings |
| POST | `/api/bookings` | Create a booking (`hotelId, travelerName, email, checkIn, checkOut, guests`) |
| PUT | `/api/bookings/:id` | Cancel a booking (`{ "status": "Cancelled" }`) |

## Pages
- `/dashboard` – stats and recent bookings
- `/hotels` – searchable hotel cards, details panel, Book Now
- `/bookings` – booking form with live price calculation and confirmation
- `/reservations` – all bookings with Cancel button

## Known limitations
- Data is stored in memory: restarting the backend resets it to the sample data.
- No login/authentication; all bookings are visible to everyone.
- No room availability checking, so the same hotel can be double-booked.
- Prices are in USD; no real payments.
- Hotel photos load from Unsplash; offline, a gradient placeholder is shown.
