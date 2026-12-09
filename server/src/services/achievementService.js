
const crypto = require('crypto');
const AppError = require('../utils/AppError');
const achievementRepository = require('../repositories/achievementRepository');
const storage = require('./s3Service');
const { detectFileType } = require('../utils/fileType');
const {
  formatAchievement,
  buildCertificateKey,
  certificateContentType,
  safeDownloadName,
} = require('../utils/achievementHelpers');

// The ONLY fields a request body may write
const EDITABLE_FIELDS = ['competitionName', 'competitionDate', 'result', 'description'];

const pickEditableFields = (data = {}) => {
  const picked = {};

  EDITABLE_FIELDS.forEach((name) => {
    if (data[name] !== undefined) picked[name] = data[name];
  });

  // Store dates in one consistent format
  if (picked.competitionDate !== undefined) {
    picked.competitionDate = new Date(picked.competitionDate).toISOString();
  }

  return picked;
};

// Every lookup includes the student's id, so students can only reach their own records
const getRecordOrFail = async (studentId, achievementId) => {
  const achievement = await achievementRepository.getAchievement(studentId, achievementId);
  if (!achievement) throw new AppError('Achievement not found', 404);
  return achievement;
};

// A leftover file is not worth failing the request, so errors are only logged
const removeFileQuietly = async (key) => {
  try {
    await storage.deleteCertificate(key);
  } catch (error) {
    console.error('Could not delete certificate file:', error.message);
  }
};

const createAchievement = async (studentId, body) => {
  const fields = pickEditableFields(body);

  const created = await achievementRepository.createAchievement({
    studentId,                              // from the verified token, never the body
    achievementId: crypto.randomUUID(),
    ...fields,
  });

  return formatAchievement(created);
};

const getAchievements = async (studentId) => {
  const achievements = await achievementRepository.getAchievementsByStudent(studentId);

  const sorted = achievements
    .map(formatAchievement)
    .sort((a, b) => (Date.parse(b.competitionDate) || 0) - (Date.parse(a.competitionDate) || 0));

  return { achievements: sorted, total: sorted.length };
};

const getAchievement = async (studentId, achievementId) =>
  formatAchievement(await getRecordOrFail(studentId, achievementId));

const updateAchievement = async (studentId, achievementId, body) => {
  await getRecordOrFail(studentId, achievementId);

  const updates = pickEditableFields(body);
  if (Object.keys(updates).length === 0) {
    throw new AppError('Provide at least one field to update', 400);
  }

  const updated = await achievementRepository.updateAchievement(studentId, achievementId, updates);
  return formatAchievement(updated);
};

const deleteAchievement = async (studentId, achievementId) => {
  const existing = await getRecordOrFail(studentId, achievementId);

  await achievementRepository.deleteAchievement(studentId, achievementId);

  if (existing.certificateKey) {
    await removeFileQuietly(existing.certificateKey);
  }
};

const uploadCertificate = async (studentId, achievementId, file) => {
  const existing = await getRecordOrFail(studentId, achievementId);

  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new AppError('Attach a certificate file in the "certificate" field', 400);
  }

  // Check the REAL file type from its first bytes
  const type = detectFileType(file.buffer);
  if (!type) {
    throw new AppError('Only PDF, PNG or JPG files are allowed', 400);
  }

  const key = buildCertificateKey(studentId, achievementId, type.ext);
  await storage.saveCertificate(key, file.buffer, type.mime);

  let updated;
  try {
    updated = await achievementRepository.updateAchievement(studentId, achievementId, {
      certificateKey: key,
    });
  } catch (error) {
    await removeFileQuietly(key); // do not leave an unused file behind
    throw error;
  }

  // Replacing a certificate removes the old file
  if (existing.certificateKey) {
    await removeFileQuietly(existing.certificateKey);
  }

  return formatAchievement(updated);
};

const getCertificate = async (studentId, achievementId) => {
  const achievement = await getRecordOrFail(studentId, achievementId);

  if (!achievement.certificateKey) {
    throw new AppError('No certificate has been uploaded for this achievement', 404);
  }

  const stream = await storage.getCertificateStream(achievement.certificateKey);
  const ext = achievement.certificateKey.split('.').pop();

  return {
    stream,
    contentType: certificateContentType(ext),
    filename: safeDownloadName(achievement.competitionName, ext),
  };
};

module.exports = {
  createAchievement,
  getAchievements,
  getAchievement,
  updateAchievement,
  deleteAchievement,
  uploadCertificate,
  getCertificate,
};
