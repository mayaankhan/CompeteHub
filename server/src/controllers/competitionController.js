
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseHandler');
const competitionService = require('../services/competitionService');
const { COMPETITION_STATUS } = require('../config/constants');

// ---------- Public ----------

// GET /api/competitions
const listCompetitions = asyncHandler(async (req, res) => {
  const data = await competitionService.getApprovedCompetitions(req.query);
  sendSuccess(res, 200, 'Competitions retrieved successfully', data);
});

// GET /api/competitions/:id
const getCompetition = asyncHandler(async (req, res) => {
  const competition = await competitionService.getApprovedCompetitionById(req.params.id);
  sendSuccess(res, 200, 'Competition retrieved successfully', { competition });
});

// ---------- Organizer ----------

// POST /api/competitions
const createCompetition = asyncHandler(async (req, res) => {
  const competition = await competitionService.submitCompetition(req.user, req.body);
  sendSuccess(res, 201, 'Competition submitted successfully and is pending admin review', {
    competition,
  });
});

// GET /api/competitions/my-submissions
const getMySubmissions = asyncHandler(async (req, res) => {
  const data = await competitionService.getMySubmissions(req.user.userId, req.query);
  sendSuccess(res, 200, 'Your submissions retrieved successfully', data);
});

// ---------- Organizer (own) or Admin ----------

// PUT /api/competitions/:id
const updateCompetition = asyncHandler(async (req, res) => {
  const competition = await competitionService.updateCompetition(req.user, req.params.id, req.body);
  sendSuccess(res, 200, 'Competition updated successfully', { competition });
});

// DELETE /api/competitions/:id
const deleteCompetition = asyncHandler(async (req, res) => {
  await competitionService.deleteCompetition(req.user, req.params.id);
  sendSuccess(res, 200, 'Competition deleted successfully');
});

// ---------- Admin ----------

// GET /api/admin/competitions/pending
const getPendingCompetitions = asyncHandler(async (req, res) => {
  const data = await competitionService.getCompetitionsForAdmin(COMPETITION_STATUS.PENDING, req.query);
  sendSuccess(res, 200, 'Pending competitions retrieved successfully', data);
});

// GET /api/admin/competitions?status=
const getAllCompetitionsForAdmin = asyncHandler(async (req, res) => {
  const data = await competitionService.getCompetitionsForAdmin(req.query.status, req.query);
  sendSuccess(res, 200, 'Competitions retrieved successfully', data);
});

// PATCH /api/admin/competitions/:id/approve
const approveCompetition = asyncHandler(async (req, res) => {
  const competition = await competitionService.reviewCompetition(
    req.params.id,
    'approve',
    undefined,
    req.user.userId
  );
  sendSuccess(res, 200, 'Competition approved successfully', { competition });
});

// PATCH /api/admin/competitions/:id/reject
const rejectCompetition = asyncHandler(async (req, res) => {
  const competition = await competitionService.reviewCompetition(
    req.params.id,
    'reject',
    req.body.reason,
    req.user.userId
  );
  sendSuccess(res, 200, 'Competition rejected', { competition });
});

module.exports = {
  listCompetitions,
  getCompetition,
  createCompetition,
  getMySubmissions,
  updateCompetition,
  deleteCompetition,
  getPendingCompetitions,
  getAllCompetitionsForAdmin,
  approveCompetition,
  rejectCompetition,
};
