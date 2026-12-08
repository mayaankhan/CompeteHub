const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseHandler');
const savedCompetitionService = require('../services/savedCompetitionService');

// POST /api/saved-competitions
const saveCompetition = asyncHandler(async (req, res) => {
  const saved = await savedCompetitionService.saveCompetition(
    req.user.userId,
    req.body.competitionId
  );
  sendSuccess(res, 201, 'Competition saved successfully', { saved });
});

// GET /api/saved-competitions
const listSavedCompetitions = asyncHandler(async (req, res) => {
  const data = await savedCompetitionService.getSavedCompetitions(req.user.userId);
  sendSuccess(res, 200, 'Saved competitions retrieved successfully', data);
});

// DELETE /api/saved-competitions/:id   (:id is the competitionId)
const removeSavedCompetition = asyncHandler(async (req, res) => {
  await savedCompetitionService.removeSavedCompetition(req.user.userId, req.params.id);
  sendSuccess(res, 200, 'Saved competition removed successfully');
});

module.exports = { saveCompetition, listSavedCompetitions, removeSavedCompetition };