const express = require('express');
const router = express.Router();
const theaterController = require('../controllers/theaterController');
const { protect } = require('../middleware/authMiddleware');
const { validateTheater } = require('../middleware/validationMiddleware');

router.get('/', theaterController.getTheaters);
router.post('/', protect, validateTheater, theaterController.createTheater);

module.exports = router;
