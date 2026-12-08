const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseHandler');
const competitionService = require('../services/competitionService');
const registrationService = require('../services/registrationService');
const recommendationService = require('../services/recommendationService');

// GET /api/recommendations
const getRecommendations = asyncHandler(async (req, res) => {
  const student = req.user; // skills and interests come from the verified user record

  const profileSize = (student.skills?.length || 0) + (student.interests?.length || 0);
  if (profileSize === 0) {
    return sendSuccess(
      res,
      200,
      'Add skills and interests to your profile to get recommendations',
      { recommendations: [], total: 0, profileComplete: false }
    );
  }

  const [approved, tracking] = await Promise.all([
    competitionService.getAllApprovedCompetitions(),
    registrationService.getTrackingSummary(student.userId),
  ]);

  const results = recommendationService.recommendCompetitions(student, approved, {
    limit: recommendationService.parseLimit(req.query.limit),
    excludeIds: tracking.activeRegistrationIds, // hide what they already registered for
  });

  const recommendations = results.map((result) => ({
    ...result,
    isSaved: tracking.savedIds.has(result.competition.competitionId),
  }));

  sendSuccess(res, 200, 'Recommendations retrieved successfully', {
    recommendations,
    total: recommendations.length,
    profileComplete: true,
  });
});

module.exports = { getRecommendations };