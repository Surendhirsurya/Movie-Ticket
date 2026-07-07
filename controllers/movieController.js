const Movie = require('../models/Movie');
const redisService = require('../services/redisService');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * @desc    Get all movies (cached in Redis)
 * @route   GET /api/movies
 * @access  Public
 */
const getMovies = async (req, res, next) => {
  try {
    // 1. Try to fetch from Redis cache first
    const cachedMovies = await redisService.getMoviesCache();
    if (cachedMovies) {
      return successResponse(res, 200, 'Movies retrieved successfully (cached)', cachedMovies);
    }

    // 2. Fetch from MongoDB if cache is empty
    const movies = await Movie.find({});
    
    // 3. Save result to Redis Cache
    await redisService.setMoviesCache(movies);

    return successResponse(res, 200, 'Movies retrieved successfully', movies);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get movie by ID
 * @route   GET /api/movies/:id
 * @access  Public
 */
const getMovieById = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return errorResponse(res, 404, 'Movie not found');
    }
    return successResponse(res, 200, 'Movie retrieved successfully', movie);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new movie
 * @route   POST /api/movies
 * @access  Private
 */
const createMovie = async (req, res, next) => {
  try {
    const { title, language, genre, duration, description, posterUrl } = req.body;

    const movie = await Movie.create({
      title,
      language,
      genre,
      duration,
      description,
      posterUrl
    });

    // Invalidate the cache to ensure new movie is visible on next list call
    await redisService.invalidateMoviesCache();

    return successResponse(res, 201, 'Movie created successfully', movie);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMovies,
  getMovieById,
  createMovie
};
