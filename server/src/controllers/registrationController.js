const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseHandler');
const registrationService = require('../services/registrationService');

// POST /api/registrations
const createRegistration = asyncHandler(async (req, res) => {
  const registration = await registrationService.registerForCompetition(
    req.user.userId,
    req.body.competitionId
  );
  sendSuccess(res, 201, 'Registration recorded successfully', { registration });
});

// GET /api/registrations?status=
const listRegistrations = asyncHandler(async (req, res) => {
  const data = await registrationService.getMyRegistrations(req.user.userId, req.query.status);
  sendSuccess(res, 200, 'Registrations retrieved successfully', data);
});

// PATCH /api/registrations/:id   (:id is the competitionId)
const updateRegistration = asyncHandler(async (req, res) => {
  const registration = await registrationService.updateRegistrationStatus(
    req.user.userId,
    req.params.id,
    req.body.status
  );
  sendSuccess(res, 200, 'Registration updated successfully', { registration });
});

module.exports = { createRegistration, listRegistrations, updateRegistration };