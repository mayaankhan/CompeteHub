const express = require('express');
const { query } = require('express-validator');
const { getRecommendations } = require('../controllers/recommendationController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.get(
  '/',
  protect,
  authorizeRoles('Student'),
  query('limit').optional().isInt({ min: 1, max: 20 }).withMessage('limit must be between 1 and 20'),
  validate,
  getRecommendations
);

module.exports = router;