const Show = require('../models/Show');
const Movie = require('../models/Movie');
const Theater = require('../models/Theater');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * @desc    Get all shows (with optional filtering by movieId or theaterId)
 * @route   GET /api/shows
 * @access  Public
 */
const getShows = async (req, res, next) => {
  try {
    const { movieId, theaterId } = req.query;
    const filter = {};

    if (movieId) filter.movieId = movieId;
    if (theaterId) filter.theaterId = theaterId;

    const shows = await Show.find(filter)
      .populate('movieId', 'title language genre')
      .populate('theaterId', 'name city');

    return successResponse(res, 200, 'Shows retrieved successfully', shows);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get show by ID
 * @route   GET /api/shows/:id
 * @access  Public
 */
const getShowById = async (req, res, next) => {
  try {
    const show = await Show.findById(req.params.id)
      .populate('movieId')
      .populate('theaterId');

    if (!show) {
      return errorResponse(res, 404, 'Show not found');
    }

    return successResponse(res, 200, 'Show retrieved successfully', show);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new show
 * @route   POST /api/shows
 * @access  Private
 */
const createShow = async (req, res, next) => {
  try {
    const { movieId, theaterId, showTime, price, totalSeats } = req.body;

    // Verify movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return errorResponse(res, 404, 'Referenced Movie not found');
    }

    // Verify theater exists
    const theater = await Theater.findById(theaterId);
    if (!theater) {
      return errorResponse(res, 404, 'Referenced Theater not found');
    }

    const show = await Show.create({
      movieId,
      theaterId,
      showTime,
      price,
      totalSeats
    });

    return successResponse(res, 201, 'Show created successfully', show);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getShows,
  getShowById,
  createShow
};
