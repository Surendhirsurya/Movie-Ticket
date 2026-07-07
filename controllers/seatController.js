const Show = require('../models/Show');
const redisService = require('../services/redisService');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * @desc    Lock seats for a show in Redis
 * @route   POST /api/seats/lock
 * @access  Private (JWT Auth)
 */
const lockSeats = async (req, res, next) => {
  try {
    const { showId, seats } = req.body;
    const userId = req.user._id;

    // 1. Verify show exists
    const show = await Show.findById(showId);
    if (!show) {
      return errorResponse(res, 404, 'Show not found');
    }

    // 2. Perform lock via Redis service
    try {
      await redisService.lockSeats(showId, seats, userId);
      return successResponse(res, 200, `Seats locked successfully for 5 minutes`, {
        showId,
        seats,
        lockedBy: userId,
        expirySeconds: 300
      });
    } catch (lockError) {
      return errorResponse(res, 400, lockError.message);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Release seats locked by the current user
 * @route   POST /api/seats/release
 * @access  Private (JWT Auth)
 */
const releaseSeats = async (req, res, next) => {
  try {
    const { showId, seats } = req.body;
    const userId = req.user._id;

    // 1. Perform release via Redis service
    const results = await redisService.releaseSeats(showId, seats, userId);
    
    // Check if any seat actually got released
    const releasedCount = results.filter(r => r.released).length;

    if (releasedCount === 0) {
      return errorResponse(
        res,
        400,
        'No locks were released. You may not own the locks, or they have already expired.'
      );
    }

    return successResponse(res, 200, `${releasedCount} seats released successfully`, {
      showId,
      results
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  lockSeats,
  releaseSeats
};
