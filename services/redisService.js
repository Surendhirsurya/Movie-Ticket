const redis = require('../config/redis');
const Booking = require('../models/Booking');

// Cache Keys
const MOVIE_LIST_KEY = 'movies:list';
const MOVIE_LIST_TTL = 300; // 5 minutes in seconds

/**
 * Get movie list from cache
 */
const getMoviesCache = async () => {
  try {
    const cachedData = await redis.get(MOVIE_LIST_KEY);
    if (cachedData) {
      console.log('Serving movies list from Redis Cache');
      return JSON.parse(cachedData);
    }
    return null;
  } catch (error) {
    console.error('Redis getMoviesCache error:', error);
    return null; // Fallback to DB
  }
};

/**
 * Set movie list cache
 */
const setMoviesCache = async (movies) => {
  try {
    await redis.set(MOVIE_LIST_KEY, JSON.stringify(movies), 'EX', MOVIE_LIST_TTL);
    console.log('Saved movies list to Redis Cache');
  } catch (error) {
    console.error('Redis setMoviesCache error:', error);
  }
};

/**
 * Invalidate movie list cache
 */
const invalidateMoviesCache = async () => {
  try {
    await redis.del(MOVIE_LIST_KEY);
    console.log('Invalidated movies list Redis Cache');
  } catch (error) {
    console.error('Redis invalidateMoviesCache error:', error);
  }
};

/**
 * Verify seats are not already booked in MongoDB or locked in Redis.
 * Returns true if available, otherwise throws an error.
 */
const checkSeatsAvailability = async (showId, seats, userId = null) => {
  // 1. Check if seats are already booked in MongoDB (status: CONFIRMED)
  const existingBookings = await Booking.find({
    showId,
    bookingStatus: 'CONFIRMED',
    seats: { $in: seats }
  });

  if (existingBookings.length > 0) {
    // Find which seats are booked
    const bookedSeats = [];
    existingBookings.forEach((b) => {
      b.seats.forEach((seat) => {
        if (seats.includes(seat)) {
          bookedSeats.push(seat);
        }
      });
    });
    throw new Error(`Seats already booked: ${bookedSeats.join(', ')}`);
  }

  // 2. Check if seats are locked in Redis by other users
  for (const seat of seats) {
    const key = `show:${showId}:seat:${seat}`;
    const lockedBy = await redis.get(key);
    
    // If locked by someone else, throw error
    if (lockedBy && lockedBy !== userId?.toString()) {
      throw new Error(`Seat already locked by another user.`);
    }
  }

  return true;
};

/**
 * Lock seats in Redis for a specific user.
 * Performs checking and locking with an atomic rollback if locking fails.
 */
const lockSeats = async (showId, seats, userId) => {
  // First, verify availability (DB booked and Redis locks)
  await checkSeatsAvailability(showId, seats, userId);

  const acquiredLocks = [];

  for (const seat of seats) {
    const key = `show:${showId}:seat:${seat}`;
    // Use SET key value NX EX 300 to lock atomically
    const result = await redis.set(key, userId.toString(), 'NX', 'EX', 300);
    
    if (result === 'OK') {
      acquiredLocks.push(key);
    } else {
      // If we failed to lock even one seat, rollback all locks acquired in this call
      if (acquiredLocks.length > 0) {
        await redis.del(...acquiredLocks);
      }
      throw new Error(`Seat already locked by another user.`);
    }
  }

  console.log(`Locked seats [${seats.join(', ')}] for show ${showId} under user ${userId}`);
  return true;
};

/**
 * Release seats locked in Redis, verifying ownership.
 */
const releaseSeats = async (showId, seats, userId) => {
  const results = [];

  for (const seat of seats) {
    const key = `show:${showId}:seat:${seat}`;
    // Atomic release using Lua script to verify ownership
    const script = `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      else
        return 0
      end
    `;
    const res = await redis.eval(script, 1, key, userId.toString());
    results.push({ seat, released: res === 1 });
  }

  console.log(`Release result for seats [${seats.join(', ')}] for show ${showId}:`, results);
  return results;
};

/**
 * Verifies lock ownership for all seats, and deletes the locks on success.
 * This is used during booking confirmation.
 */
const verifyAndRemoveLocks = async (showId, seats, userId) => {
  // Check ownership
  for (const seat of seats) {
    const key = `show:${showId}:seat:${seat}`;
    const lockedBy = await redis.get(key);

    if (lockedBy !== userId.toString()) {
      throw new Error(`Lock for seat ${seat} has expired or is owned by another user.`);
    }
  }

  // Delete all locks since they are now booked
  const keys = seats.map((seat) => `show:${showId}:seat:${seat}`);
  if (keys.length > 0) {
    await redis.del(...keys);
  }

  console.log(`Verified and deleted Redis locks for seats [${seats.join(', ')}] for show ${showId}`);
  return true;
};

module.exports = {
  getMoviesCache,
  setMoviesCache,
  invalidateMoviesCache,
  checkSeatsAvailability,
  lockSeats,
  releaseSeats,
  verifyAndRemoveLocks
};
