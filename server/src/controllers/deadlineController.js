const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseHandler');
const registrationService = require('../services/registrationService');

// GET /api/deadlines/upcoming?days=7
const getUpcomingDeadlines = asyncHandler(async (req, res) => {
  const data = await registrationService.getUpcomingDeadlines(req.user.userId, req.query.days);
  sendSuccess(res, 200, 'Upcoming deadlines retrieved successfully', data);
});

module.exports = { getUpcomingDeadlines };