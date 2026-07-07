const Theater = require('../models/Theater');
const { successResponse } = require('../utils/response');

/**
 * @desc    Get all theaters
 * @route   GET /api/theaters
 * @access  Public
 */
const getTheaters = async (req, res, next) => {
  try {
    const theaters = await Theater.find({});
    return successResponse(res, 200, 'Theaters retrieved successfully', theaters);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new theater
 * @route   POST /api/theaters
 * @access  Private
 */
const createTheater = async (req, res, next) => {
  try {
    const { name, city, screens } = req.body;

    const theater = await Theater.create({
      name,
      city,
      screens
    });

    return successResponse(res, 201, 'Theater created successfully', theater);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTheaters,
  createTheater
};
