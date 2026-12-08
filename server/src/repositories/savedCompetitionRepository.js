// Adapter around Member 3's savedCompetitions operations (no second implementation).
const db = require('../../../database/operations/savedCompetitions');

const saveCompetition = (studentId, competitionId) => db.saveCompetition(studentId, competitionId);
const getSavedCompetitions = (studentId) => db.getSavedCompetitions(studentId);
const isCompetitionSaved = (studentId, competitionId) => db.isCompetitionSaved(studentId, competitionId);
const removeSavedCompetition = (studentId, competitionId) =>
  db.removeSavedCompetition(studentId, competitionId);

module.exports = {
  saveCompetition,
  getSavedCompetitions,
  isCompetitionSaved,
  removeSavedCompetition,
};