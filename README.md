# Real-Time Expert Session Booking System

A full-stack web application for browsing experts and booking sessions in real-time.

## Tech Stack

| Layer      | Technology               |
|-----------|--------------------------|
| Frontend  | React (Vite)             |
| Backend   | Node.js + Express        |
| Database  | MongoDB (Mongoose)       |
| Real-time | Socket.io                |

## Features

- **Expert Listing** — Search, filter by category, pagination
- **Expert Detail** — View available slots grouped by date
- **Real-Time Booking** — Slots update live via Socket.io
- **My Bookings** — Look up bookings by email with status badges
- **Double-Booking Prevention** — Compound unique index at database level

## Project Structure

```
├── server/
│   ├── config/db.js
│   ├── models/          (Expert, Booking)
│   ├── controllers/     (expertController, bookingController)
│   ├── routes/          (expertRoutes, bookingRoutes)
│   ├── middleware/       (asyncHandler, errorHandler, validate)
│   ├── server.js
│   ├── seed.js
│   └── .env
└── client/
    └── src/
        ├── components/  (Navbar, Spinner)
        ├── pages/       (ExpertListPage, ExpertDetailPage, BookingPage, MyBookingsPage)
        ├── services/    (api, socket)
        ├── App.jsx
        └── index.css
```

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally on `mongodb://localhost:27017`)

### 1. Backend Setup

```bash
cd server
npm install
```

### 2. Seed Database

```bash
cd server
npm run seed
```

This creates 5 experts with available slots for the next 5 days.

### 3. Start Backend Server

```bash
cd server
npm start
```

Server runs on `http://localhost:5000`.

### 4. Frontend Setup

```bash
cd client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## API Endpoints

| Method | Endpoint               | Description                      |
|--------|------------------------|----------------------------------|
| GET    | /api/experts           | List experts (page, category, search) |
| GET    | /api/experts/:id       | Get expert details               |
| POST   | /api/bookings          | Create a booking                 |
| GET    | /api/bookings?email=   | Get bookings by email            |
| PATCH  | /api/bookings/:id/status | Update booking status          |

## Environment Variables

Create `server/.env`:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/expert-booking
```

## Deployment Notes

1. Set `MONGO_URI` to your production MongoDB connection string (e.g., MongoDB Atlas)
2. Build the React frontend: `cd client && npm run build`
3. Serve the `client/dist` folder from your Node.js server or a CDN
4. For production Socket.io, set `cors.origin` to your actual frontend domain
5. Consider using PM2 or Docker for process management
