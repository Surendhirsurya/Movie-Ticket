const { body, param, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const { errorResponse } = require('../utils/response');

// Helper to check for validation errors
const validateResults = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return errorResponse(res, 400, 'Validation failed', errors.array());
  }
  next();
};

// Validate Mongoose ObjectId in URL parameters
const validateMongoId = (paramName) => [
  param(paramName)
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage(`Invalid ID format for ${paramName}`),
  validateResults
];

// Register validation rules
const validateRegister = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  validateResults
];

// Login validation rules
const validateLogin = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validateResults
];

// Movie creation validation rules
const validateMovie = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Movie title is required'),
  body('language')
    .trim()
    .notEmpty()
    .withMessage('Movie language is required'),
  body('genre')
    .trim()
    .notEmpty()
    .withMessage('Movie genre is required'),
  body('duration')
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive integer representing minutes'),
  body('description')
    .optional()
    .trim(),
  body('posterUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Poster URL must be a valid URL'),
  validateResults
];

// Theater creation validation rules
const validateTheater = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Theater name is required'),
  body('city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  body('screens')
    .isArray({ min: 1 })
    .withMessage('Screens must be an array with at least one screen'),
  body('screens.*.name')
    .trim()
    .notEmpty()
    .withMessage('Screen name is required'),
  body('screens.*.capacity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Screen capacity must be a positive integer'),
  validateResults
];

// Show creation validation rules
const validateShow = [
  body('movieId')
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('Invalid Movie ID format'),
  body('theaterId')
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('Invalid Theater ID format'),
  body('showTime')
    .isISO8601()
    .withMessage('Show time must be a valid ISO8601 date-time string'),
  body('price')
    .isFloat({ min: 0.01 })
    .withMessage('Price must be a positive number'),
  body('totalSeats')
    .isInt({ min: 1 })
    .withMessage('Total seats must be a positive integer'),
  validateResults
];

// Seat Lock & Release validation rules
const validateSeatAction = [
  body('showId')
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('Invalid Show ID format'),
  body('seats')
    .isArray({ min: 1 })
    .withMessage('Seats must be an array of strings representing seat numbers'),
  body('seats.*')
    .trim()
    .notEmpty()
    .withMessage('Seat number cannot be empty'),
  validateResults
];

// Booking validation rules
const validateBooking = [
  body('showId')
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('Invalid Show ID format'),
  body('seats')
    .isArray({ min: 1 })
    .withMessage('Seats must be an array of strings representing seat numbers'),
  body('seats.*')
    .trim()
    .notEmpty()
    .withMessage('Seat number cannot be empty'),
  validateResults
];

module.exports = {
  validateMongoId,
  validateRegister,
  validateLogin,
  validateMovie,
  validateTheater,
  validateShow,
  validateSeatAction,
  validateBooking
};
