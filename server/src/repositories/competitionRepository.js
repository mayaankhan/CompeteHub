
// DynamoDB-backed competition repository.
// A thin adapter around Member 3's database module. We do not create
// another DynamoDB client or duplicate his operations.
//
// Path check: server/src/repositories -> ../../../ = repo root -> database/...
const db = require('../../../database/operations/competitions');

// Member 3's list functions return ONE page: { items, lastEvaluatedKey }.
// This helper keeps asking for the next page until there are no more,
// so the rest of the backend simply receives a plain array.
const collectAllPages = async (fetchPage) => {
  const all = [];
  let lastEvaluatedKey = null;

  do {
    const page = await fetchPage(lastEvaluatedKey ? { lastEvaluatedKey } : {});
    all.push(...page.items);
    lastEvaluatedKey = page.lastEvaluatedKey;
  } while (lastEvaluatedKey);

  return all;
};

const createCompetition = (competition) => db.createCompetition(competition);

const getCompetitionById = (competitionId) => db.getCompetitionById(competitionId);

const getApprovedCompetitions = () =>
  collectAllPages((options) => db.getApprovedCompetitions(options));

const getCompetitionsByStatus = (status) =>
  collectAllPages((options) => db.getCompetitionsByStatus(status, options));

const getCompetitionsByOrganizer = (organizerId) =>
  collectAllPages((options) => db.getCompetitionsByOrganizer(organizerId, options));

// Returns the updated competition. (status cannot be changed here,
// that is only possible through reviewCompetition)
const updateCompetition = (competitionId, updates) =>
  db.updateCompetition(competitionId, updates);

// decision: 'Approved' or 'Rejected'. Only Pending competitions can be reviewed.
const reviewCompetition = (competitionId, decision, rejectionReason, reviewedBy) =>
  db.reviewCompetition(competitionId, decision, rejectionReason, reviewedBy);

const deleteCompetition = (competitionId) => db.deleteCompetition(competitionId);

module.exports = {
  createCompetition,
  getCompetitionById,
  getApprovedCompetitions,
  getCompetitionsByStatus,
  getCompetitionsByOrganizer,
  updateCompetition,
  reviewCompetition,
  deleteCompetition,
};
