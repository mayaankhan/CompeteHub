const AppError = require('../utils/AppError');
const competitionRepository = require('../repositories/competitionRepository');
const savedCompetitionRepository = require('../repositories/savedCompetitionRepository');
const competitionService = require('./competitionService');
const { COMPETITION_STATUS } = require('../config/constants');

const saveCompetition = async (studentId, competitionId) => {
  const competition = await competitionRepository.getCompetitionById(competitionId);

  // Only approved competitions are public, so only they can be saved
  if (!competition || competition.status !== COMPETITION_STATUS.APPROVED) {
    throw new AppError('Competition not found', 404);
  }

  if (await savedCompetitionRepository.isCompetitionSaved(studentId, competitionId)) {
    throw new AppError('Competition is already saved', 409);
  }

  return savedCompetitionRepository.saveCompetition(studentId, competitionId);
};

const getSavedCompetitions = async (studentId) => {
  const [saved, competitionMap] = await Promise.all([
    savedCompetitionRepository.getSavedCompetitions(studentId),
    competitionService.getApprovedCompetitionMap(),
  ]);

  // Competitions that were deleted are left out of the list
  const items = saved
    .filter((entry) => competitionMap.has(entry.competitionId))
    .map((entry) => ({
      competitionId: entry.competitionId,
      savedAt: entry.savedAt,
      competition: competitionMap.get(entry.competitionId),
    }))
    .sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt));

  return { savedCompetitions: items, total: items.length };
};

const removeSavedCompetition = async (studentId, competitionId) => {
  if (!(await savedCompetitionRepository.isCompetitionSaved(studentId, competitionId))) {
    throw new AppError('Saved competition not found', 404);
  }

  await savedCompetitionRepository.removeSavedCompetition(studentId, competitionId);
};

module.exports = { saveCompetition, getSavedCompetitions, removeSavedCompetition };