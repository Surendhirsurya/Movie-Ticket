const Booking = require('../models/Booking');
const Show = require('../models/Show');
const redis = require('../config/redis');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * @desc    Confirm booking (Verify lock, save to DB, remove Redis locks)
 * @route   POST /api/bookings
 * @access  Private (JWT Auth)
 */
const createBooking = async (req, res, next) => {
  try {
    const { showId, seats } = req.body;
    const userId = req.user._id;

    // 1. Verify show exists
    const show = await Show.findById(showId);
    if (!show) {
      return errorResponse(res, 404, 'Show not found');
    }

    // 2. Verify user owns the seat locks in Redis
    for (const seat of seats) {
      const key = `show:${showId}:seat:${seat}`;
      const lockedBy = await redis.get(key);

      if (lockedBy !== userId.toString()) {
        return errorResponse(
          res,
          400,
          `Seat ${seat} is not locked by you or the lock has expired. Please lock seats first.`
        );
      }
    }

    // 3. Prevent duplicate seat booking in DB (double check)
    const duplicateBookings = await Booking.find({
      showId,
      bookingStatus: 'CONFIRMED',
      seats: { $in: seats }
    });

    if (duplicateBookings.length > 0) {
      return errorResponse(res, 400, 'One or more of these seats are already booked.');
    }

    // 4. Calculate total amount
    const totalAmount = show.price * seats.length;

    // 5. Save booking to MongoDB
    const booking = await Booking.create({
      userId,
      showId,
      seats,
      totalAmount,
      bookingStatus: 'CONFIRMED'
    });

    // 6. Remove Redis locks after successful booking
    const lockKeys = seats.map((seat) => `show:${showId}:seat:${seat}`);
    if (lockKeys.length > 0) {
      await redis.del(...lockKeys);
    }

    console.log(`Booking confirmed for user ${userId}, booking ID: ${booking._id}`);

    // Populate show details to return to user
    const populatedBooking = await Booking.findById(booking._id).populate({
      path: 'showId',
      populate: [
        { path: 'movieId', select: 'title language genre' },
        { path: 'theaterId', select: 'name city' }
      ]
    });

    return successResponse(res, 201, 'Booking confirmed successfully', populatedBooking);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get bookings for logged-in user
 * @route   GET /api/bookings/my
 * @access  Private (JWT Auth)
 */
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate({
        path: 'showId',
        populate: [
          { path: 'movieId', select: 'title language genre duration posterUrl' },
          { path: 'theaterId', select: 'name city' }
        ]
      })
      .sort({ createdAt: -1 });

    return successResponse(res, 200, 'User bookings retrieved successfully', bookings);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings
};
