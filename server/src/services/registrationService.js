const AppError = require('../utils/AppError');
const competitionRepository = require('../repositories/competitionRepository');
const registrationRepository = require('../repositories/registrationRepository');
const savedCompetitionRepository = require('../repositories/savedCompetitionRepository');
const competitionService = require('./competitionService');
const { buildUpcomingDeadlines } = require('../utils/deadlines');
const { COMPETITION_STATUS } = require('../config/constants');

const STATUS = Object.freeze({
  REGISTERED: 'Registered',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
});

// Allowed status changes. Completed and Cancelled are final.
// (To register again after cancelling, the student registers again with POST.)
const ALLOWED_TRANSITIONS = {
  [STATUS.REGISTERED]: [STATUS.COMPLETED, STATUS.CANCELLED],
  [STATUS.COMPLETED]: [],
  [STATUS.CANCELLED]: [],
};

// Note: CompeteHub records the student's intention. The real registration
// still happens on the organizer's external registration link.
const registerForCompetition = async (studentId, competitionId) => {
  const competition = await competitionRepository.getCompetitionById(competitionId);

  if (!competition || competition.status !== COMPETITION_STATUS.APPROVED) {
    throw new AppError('Competition not found', 404);
  }

  const existing = await registrationRepository.getRegistration(studentId, competitionId);

  if (existing && existing.status === STATUS.REGISTERED) {
    throw new AppError('You are already registered for this competition', 409);
  }
  if (existing && existing.status === STATUS.COMPLETED) {
    throw new AppError('You have already completed this competition', 409);
  }

  const deadline = Date.parse(competition.registrationDeadline);
  if (!Number.isNaN(deadline) && deadline < Date.now()) {
    throw new AppError('The registration deadline for this competition has passed', 400);
  }

  // Registering again after cancelling: replace the old record with a fresh one
  if (existing) {
    await registrationRepository.deleteRegistration(studentId, competitionId);
  }

  return registrationRepository.createRegistration(studentId, competitionId);
};

const getMyRegistrations = async (studentId, status) => {
  const [registrations, competitionMap] = await Promise.all([
    registrationRepository.getRegistrationsByStudent(studentId),
    competitionService.getApprovedCompetitionMap(),
  ]);

  const items = registrations
    .filter((registration) => !status || registration.status === status)
    .map((registration) => ({
      ...registration,
      // null if the competition was deleted (the history is kept)
      competition: competitionMap.get(registration.competitionId) || null,
    }))
    .sort((a, b) => Date.parse(b.registeredAt) - Date.parse(a.registeredAt));

  return { registrations: items, total: items.length };
};

const updateRegistrationStatus = async (studentId, competitionId, newStatus) => {
  const existing = await registrationRepository.getRegistration(studentId, competitionId);
  if (!existing) throw new AppError('Registration not found', 404);

  const allowed = ALLOWED_TRANSITIONS[existing.status] || [];
  if (!allowed.includes(newStatus)) {
    throw new AppError(
      `A registration that is ${existing.status} cannot be changed to ${newStatus}`,
      409
    );
  }

  return registrationRepository.updateRegistrationStatus(studentId, competitionId, newStatus);
};

// Saved + registered competitions whose registration deadline is coming up
const getUpcomingDeadlines = async (studentId, days) => {
  const window = Math.min(Math.max(parseInt(days, 10) || 7, 1), 60);

  const [saved, registrations, competitions] = await Promise.all([
    savedCompetitionRepository.getSavedCompetitions(studentId),
    registrationRepository.getRegistrationsByStudent(studentId),
    competitionService.getAllApprovedCompetitions(),
  ]);

  const deadlines = buildUpcomingDeadlines({
    savedCompetitionIds: saved.map((entry) => entry.competitionId),
    registrations,
    competitions,
    days: window,
  });

  return { deadlines, days: window, total: deadlines.length };
};

// Used by recommendations: what the student already saved or registered for
const getTrackingSummary = async (studentId) => {
  const [saved, registrations] = await Promise.all([
    savedCompetitionRepository.getSavedCompetitions(studentId),
    registrationRepository.getRegistrationsByStudent(studentId),
  ]);

  return {
    savedIds: new Set(saved.map((entry) => entry.competitionId)),
    activeRegistrationIds: new Set(
      registrations.filter((r) => r.status !== STATUS.CANCELLED).map((r) => r.competitionId)
    ),
  };
};

module.exports = {
  registerForCompetition,
  getMyRegistrations,
  updateRegistrationStatus,
  getUpcomingDeadlines,
  getTrackingSummary,
};