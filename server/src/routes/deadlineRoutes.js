const express = require('express');
const { getUpcomingDeadlines } = require('../controllers/deadlineController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const { deadlinesQueryRules } = require('../validations/studentValidation');

const router = express.Router();

router.get(
  '/upcoming',
  protect,
  authorizeRoles('Student'),
  deadlinesQueryRules,
  validate,
  getUpcomingDeadlines
);

module.exports = router;