
const { pipeline } = require('stream/promises');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseHandler');
const achievementService = require('../services/achievementService');

// POST /api/achievements
const createAchievement = asyncHandler(async (req, res) => {
  const achievement = await achievementService.createAchievement(req.user.userId, req.body);
  sendSuccess(res, 201, 'Achievement added successfully', { achievement });
});

// GET /api/achievements
const listAchievements = asyncHandler(async (req, res) => {
  const data = await achievementService.getAchievements(req.user.userId);
  sendSuccess(res, 200, 'Achievements retrieved successfully', data);
});

// GET /api/achievements/:id
const getAchievement = asyncHandler(async (req, res) => {
  const achievement = await achievementService.getAchievement(req.user.userId, req.params.id);
  sendSuccess(res, 200, 'Achievement retrieved successfully', { achievement });
});

// PUT /api/achievements/:id
const updateAchievement = asyncHandler(async (req, res) => {
  const achievement = await achievementService.updateAchievement(
    req.user.userId,
    req.params.id,
    req.body
  );
  sendSuccess(res, 200, 'Achievement updated successfully', { achievement });
});

// DELETE /api/achievements/:id
const deleteAchievement = asyncHandler(async (req, res) => {
  await achievementService.deleteAchievement(req.user.userId, req.params.id);
  sendSuccess(res, 200, 'Achievement deleted successfully');
});

// Used before the upload: reject unknown/foreign achievements BEFORE reading the file
const checkAchievementExists = asyncHandler(async (req, res, next) => {
  await achievementService.getAchievement(req.user.userId, req.params.id);
  next();
});

// POST /api/achievements/:id/certificate
const uploadCertificate = asyncHandler(async (req, res) => {
  const achievement = await achievementService.uploadCertificate(
    req.user.userId,
    req.params.id,
    req.file
  );
  sendSuccess(res, 200, 'Certificate uploaded successfully', { achievement });
});

// GET /api/achievements/:id/certificate   (add ?download=true to force a download)
const getCertificate = asyncHandler(async (req, res) => {
  const { stream, contentType, filename } = await achievementService.getCertificate(
    req.user.userId,
    req.params.id
  );

  const isDownload = ['true', '1'].includes(String(req.query.download).toLowerCase());
  const disposition = isDownload ? 'attachment' : 'inline';

  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `${disposition}; filename="${filename}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');

  try {
    await pipeline(stream, res);
  } catch (error) {
    // Headers are already sent, so we can only log and close the connection
    console.error('Certificate stream failed:', error.message);
    res.destroy();
  }
});

module.exports = {
  createAchievement,
  listAchievements,
  getAchievement,
  updateAchievement,
  deleteAchievement,
  checkAchievementExists,
  uploadCertificate,
  getCertificate,
};
