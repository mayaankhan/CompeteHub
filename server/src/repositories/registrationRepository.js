// Adapter around Member 3's registrations operations (no second implementation).
// getRegistrationsByCompetition (CompetitionIndex) is intentionally not exposed yet;
// it will be used for deadline reminders in Stage 7.
const db = require('../../../database/operations/registrations');

const createRegistration = (studentId, competitionId) => db.createRegistration(studentId, competitionId);
const getRegistration = (studentId, competitionId) => db.getRegistration(studentId, competitionId);
const getRegistrationsByStudent = (studentId) => db.getRegistrationsByStudent(studentId);

// Member 3's function sets completedAt / cancelledAt / updatedAt by itself
const updateRegistrationStatus = (studentId, competitionId, status) =>
  db.updateRegistrationStatus(studentId, competitionId, status);

const deleteRegistration = (studentId, competitionId) => db.deleteRegistration(studentId, competitionId);

module.exports = {
  createRegistration,
  getRegistration,
  getRegistrationsByStudent,
  updateRegistrationStatus,
  deleteRegistration,
};