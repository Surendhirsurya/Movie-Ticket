const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');
const { protect } = require('../middleware/authMiddleware');
const { validateMovie, validateMongoId } = require('../middleware/validationMiddleware');

router.get('/', movieController.getMovies);
router.get('/:id', ...validateMongoId('id'), movieController.getMovieById);
router.post('/', protect, validateMovie, movieController.createMovie);

module.exports = router;
