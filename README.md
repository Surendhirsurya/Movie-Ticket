# Movie Ticket Booking Backend

A high-performance, production-ready REST API backend for a **Movie Ticket Booking System** built with **Node.js, Express.js, MongoDB, and Redis**. 

This system features an **active-locking ticket seat booking system** using Redis to handle concurrency issues (preventing duplicate ticket purchases) and Redis-based **query caching** for high-read movie endpoints.

---

## 🚀 Key Features

*   🔑 **Secure Authentication**: JWT-based stateless user authorization with bcrypt-hashed credentials.
*   ⚡ **Seat Locking System**: Lock seat numbers in Redis for **5 minutes (300s TTL)** when selected. 
*   🔒 **Concurrency Protection**: Atomic checks (`SET key value NX EX TTL`) ensure seats can never be double-locked or double-booked.
*   💾 **Distributed Caching**: Caches list of movies in Redis (5-minute TTL) with automated cache invalidation on adding new movies.
*   🧱 **Clean Architecture**: Standard **MVC (Model-View-Controller)** pattern with distinct layers for controllers, database schemas, routes, middlewares, and services.
*   🔍 **Request Validation**: Schema validations with `express-validator` to sanitize user input and validate Mongoose ObjectIds.
*   🛡️ **Robust Error Handling**: Centralized Express error-handling middleware returning standardized JSON error objects.

---

## 🛠️ Tech Stack

*   **Runtime**: Node.js (v18+)
*   **Web Framework**: Express.js
*   **Database**: MongoDB with Mongoose ODM
*   **Caching & Locking Engine**: Redis (with `ioredis` driver)
*   **Security & Auth**: jsonwebtoken, bcryptjs
*   **Validation**: express-validator

---

## 📁 Directory Structure

```text
movie-ticket-booking-backend/
├── config/              # Configuration files (DB, Redis)
│   ├── db.js            # MongoDB / Mongoose setup
│   └── redis.js         # Redis / ioredis client setup
├── controllers/         # Business logic mapping requests to models & responses
│   ├── authController.js
│   ├── movieController.js
│   ├── theaterController.js
│   ├── showController.js
│   ├── seatController.js
│   └── bookingController.js
├── middleware/          # Route guards & utilities
│   ├── authMiddleware.js       # JWT guard
│   ├── validationMiddleware.js # express-validator input checks
│   └── errorMiddleware.js      # Global error handler
├── models/              # MongoDB Mongoose schemas
│   ├── User.js
│   ├── Movie.js
│   ├── Theater.js
│   ├── Show.js
│   └── Booking.js
├── routes/              # Express API endpoints routing
│   ├── authRoutes.js
│   ├── movieRoutes.js
│   ├── theaterRoutes.js
│   ├── showRoutes.js
│   ├── seatRoutes.js
│   └── bookingRoutes.js
├── services/            # Custom logic layers
│   └── redisService.js  # Caching and locking mechanisms
├── utils/               # Reusable utility scripts
│   └── response.js      # Consolidated JSON response wrappers
├── .env                 # Environment config file
├── .env.example         # Template config file
├── api-tests.http       # VS Code Rest Client test definitions
├── package.json
└── README.md
```

---

## 🏁 Getting Started

### 📋 Prerequisites

Before running the server, make sure you have:
1.  **Node.js** (v18 or above installed)
2.  **MongoDB** running locally (`mongodb://localhost:27017`) or a remote connection string.
3.  **Redis Server** running locally (`127.0.0.1:6379`) or a remote instance.

---

### 📦 Installation

1.  **Extract/Navigate** to the project folder:
    ```bash
    cd movie-ticket-booking-backend
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Create `.env` file**:
    Make sure a `.env` file exists (a default file has been auto-generated for you). You can customize it as needed:
    ```env
    PORT=5000
    MONGODB_URI=mongodb://localhost:27017/movie_booking
    REDIS_HOST=127.0.0.1
    REDIS_PORT=6379
    REDIS_PASSWORD=
    JWT_SECRET=super_secret_movie_ticket_booking_backend_key_123456
    JWT_EXPIRES_IN=7d
    NODE_ENV=development
    ```

---

### 🏃 Running the Application

*   **Development Mode** (with automatic server restart via nodemon):
    ```bash
    npm run dev
    ```

*   **Production Mode**:
    ```bash
    npm start
    ```

You should see logs indicating successful database and Redis connections:
```text
MongoDB Connected: localhost
Redis connected to 127.0.0.1:6379
Server running in development mode on port 5000
```

---

## 🎯 Verification and Test Workflow

We have provided a complete test suite inside the [api-tests.http](file:///C:/Users/Admin/.gemini/antigravity/scratch/movie-ticket-booking-backend/api-tests.http) file. 

You can test the entire workflow with the following sequence:

1.  **Register & Login**: Register a user at `POST /api/auth/register` to receive a JWT authentication token. 
2.  **Create Movie**: Make a `POST /api/movies` request with the authentication token to add a movie.
3.  **Get Movies (Caching)**: 
    *   First request: `GET /api/movies`. The server will fetch from MongoDB and print: `Saved movies list to Redis Cache`.
    *   Subsequent requests: `GET /api/movies`. The server will fetch from Redis immediately, returning faster and outputting: `Serving movies list from Redis Cache`.
4.  **Create Theater & Show**: Add theaters and shows linking back to the movie.
5.  **Seat Locking**: 
    *   User A locks seats `["A1", "A2"]` via `POST /api/seats/lock`.
    *   User B attempts to lock seat `["A1"]` via `POST /api/seats/lock` and receives: `"Seat already locked by another user"`.
    *   Redis keys are automatically set as: `show:{showId}:seat:A1` storing `UserA_Id` with a 300s TTL.
6.  **Seat Release**:
    *   User A releases lock on `A2` via `POST /api/seats/release`.
    *   User B can now successfully lock seat `A2`.
7.  **Booking Confirmation**:
    *   User A confirms booking for seat `["A1"]` via `POST /api/bookings`.
    *   The server verifies User A holds the active lock for `A1`, records booking as `CONFIRMED` in MongoDB, and removes the Redis lock key for `A1`.

---

## 📡 API Reference

### 🔐 Authentication
*   `POST /api/auth/register` - Create user account
*   `POST /api/auth/login` - Authenticate and get JWT

### 🎬 Movies
*   `GET /api/movies` - List all movies (cached)
*   `GET /api/movies/:id` - Fetch single movie details
*   `POST /api/movies` - Create a movie (requires Auth)

### 🏢 Theaters
*   `GET /api/theaters` - List theaters
*   `POST /api/theaters` - Create a theater (requires Auth)

### 📅 Shows
*   `GET /api/shows` - List shows
*   `GET /api/shows/:id` - Fetch show details
*   `POST /api/shows` - Create show (requires Auth)

### 🔒 Seat Locking
*   `POST /api/seats/lock` - Lock seats (requires Auth)
*   `POST /api/seats/release` - Release seats (requires Auth)

### 🎫 Bookings
*   `POST /api/bookings` - Confirm booking of locked seats (requires Auth)
*   `GET /api/bookings/my` - Fetch booking history (requires Auth)
