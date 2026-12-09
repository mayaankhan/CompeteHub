// Adapter around Member 3's achievement operations (no second implementation).
const db = require('../../../database/operations/achievements');

// Member 3's list function returns ONE page: { items, lastEvaluatedKey }.
// We keep asking for the next page, so the rest of the backend gets a plain array.
const getAchievementsByStudent = async (studentId) => {
  const all = [];
  let lastEvaluatedKey = null;

  do {
    const page = await db.getAchievementsByStudent(
      studentId,
      lastEvaluatedKey ? { lastEvaluatedKey } : {}
    );
    all.push(...page.items);
    lastEvaluatedKey = page.lastEvaluatedKey;
  } while (lastEvaluatedKey);

  return all;
};

// The data object must contain studentId (Member 3's function reads it from there)
const createAchievement = (achievement) => db.createAchievement(achievement);
const getAchievement = (studentId, achievementId) => db.getAchievementById(studentId, achievementId);
const updateAchievement = (studentId, achievementId, updates) =>
  db.updateAchievement(studentId, achievementId, updates);
const deleteAchievement = (studentId, achievementId) => db.deleteAchievement(studentId, achievementId);

module.exports = {
  createAchievement,
  getAchievement,
  getAchievementsByStudent,
  updateAchievement,
  deleteAchievement,
};