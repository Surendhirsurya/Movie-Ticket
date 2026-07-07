const express = require('express');
const router = express.Router();
const showController = require('../controllers/showController');
const { protect } = require('../middleware/authMiddleware');
const { validateShow, validateMongoId } = require('../middleware/validationMiddleware');

router.get('/', showController.getShows);
router.get('/:id', ...validateMongoId('id'), showController.getShowById);
router.post('/', protect, validateShow, showController.createShow);

module.exports = router;
