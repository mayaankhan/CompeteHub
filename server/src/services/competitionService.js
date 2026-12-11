
const crypto = require('crypto');
const AppError = require('../utils/AppError');
const competitionRepository = require('../repositories/competitionRepository');
const userRepository = require('../repositories/userRepository');
const {
  COMPETITION_STATUS,
  STATUS_VALUES,
  EDITABLE_FIELDS,
  DATE_FIELDS,
} = require('../config/constants');
const {
  filterAndSortCompetitions,
  paginate,
  assertCompetitionRules,
} = require('../utils/competitionFilters');

// Copy only the allowed fields from a request body
const pickEditableFields = (data = {}) => {
  const picked = {};

  EDITABLE_FIELDS.forEach((name) => {
    if (data[name] !== undefined) picked[name] = data[name];
  });

  // Store dates in one consistent format (same as Member 3's seed data)
  DATE_FIELDS.forEach((name) => {
    if (picked[name] !== undefined) picked[name] = new Date(picked[name]).toISOString();
  });

  return picked;
};

const omit = (competition, fields) => {
  const copy = { ...competition };
  fields.forEach((field) => delete copy[field]);
  return copy;
};

// What each audience may see
const forPublic = (c) => omit(c, ['reviewedBy', 'reviewedAt', 'rejectionReason']);
const forOrganizer = (c) => omit(c, ['reviewedBy']);

const newestFirst = (list) =>
  [...list].sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));

// Adds organizer: { userId, fullName } (never the email)
const attachOrganizers = async (competitions) => {
  const ids = [...new Set(competitions.map((c) => c.organizerId).filter(Boolean))];
  const users = await Promise.all(ids.map((id) => userRepository.findById(id)));

  const organizers = new Map();
  ids.forEach((id, index) => {
    const user = users[index];
    if (user) organizers.set(id, { userId: user.userId, fullName: user.fullName });
  });

  return competitions.map((c) => ({ ...c, organizer: organizers.get(c.organizerId) || null }));
};

const getExistingOrFail = async (competitionId) => {
  const competition = await competitionRepository.getCompetitionById(competitionId);
  if (!competition) throw new AppError('Competition not found', 404);
  return competition;
};

// Organizers: own competitions only. Edit = Pending only. Delete = not Approved.
// Admins: any competition.
const assertCanModify = (user, competition, action) => {
  if (user.role === 'Admin') return;

  if (competition.organizerId !== user.userId) {
    throw new AppError('You can only modify your own competitions', 403);
  }

  if (competition.status === COMPETITION_STATUS.APPROVED) {
    throw new AppError(
      'Approved competitions cannot be changed by organizers. Please contact an admin.',
      403
    );
  }

  if (action === 'edit' && competition.status === COMPETITION_STATUS.REJECTED) {
    throw new AppError(
      'Rejected competitions cannot be edited. Please submit a new competition.',
      403
    );
  }
};

// ---------- Public ----------

const getApprovedCompetitions = async (query = {}) => {
  const approved = await competitionRepository.getApprovedCompetitions();
  const filtered = filterAndSortCompetitions(approved, query);
  const { items, pagination } = paginate(filtered, query.page, query.limit);

  return { competitions: await attachOrganizers(items.map(forPublic)), pagination };
};

const getApprovedCompetitionById = async (competitionId) => {
  const competition = await competitionRepository.getCompetitionById(competitionId);

  // Hide Pending/Rejected competitions from the public
  if (!competition || competition.status !== COMPETITION_STATUS.APPROVED) {
    throw new AppError('Competition not found', 404);
  }

  const [withOrganizer] = await attachOrganizers([forPublic(competition)]);
  return withOrganizer;
};

// All approved competitions, without paging (used by recommendations, saved, registrations, and deadlines)
const getAllApprovedCompetitions = async () => {
  const approved = await competitionRepository.getApprovedCompetitions();
  return attachOrganizers(approved.map(forPublic));
};

// Map of competitionId -> public competition, used to join saved/registered lists
const getApprovedCompetitionMap = async () => {
  const approved = await getAllApprovedCompetitions();
  return new Map(approved.map((competition) => [competition.competitionId, competition]));
};

// ---------- Organizer ----------

const submitCompetition = async (organizer, body) => {
  const fields = pickEditableFields(body);
  assertCompetitionRules(fields);

  const created = await competitionRepository.createCompetition({
    requiredSkills: [],
    ...fields,
    competitionId: crypto.randomUUID(),
    organizerId: organizer.userId,          // from the verified token, never the body
    status: COMPETITION_STATUS.PENDING,     // always Pending
    createdAt: new Date().toISOString(),
  });

  return forOrganizer(created);
};

const getMySubmissions = async (organizerId, query = {}) => {
  let submissions = await competitionRepository.getCompetitionsByOrganizer(organizerId);

  if (query.status && STATUS_VALUES.includes(query.status)) {
    submissions = submissions.filter((c) => c.status === query.status);
  }

  return {
    competitions: await attachOrganizers(newestFirst(submissions).map(forOrganizer)),
    total: submissions.length,
  };
};

// ---------- Organizer (own) or Admin (any) ----------

const updateCompetition = async (user, competitionId, body) => {
  const existing = await getExistingOrFail(competitionId);
  assertCanModify(user, existing, 'edit');

  const updates = pickEditableFields(body);
  if (Object.keys(updates).length === 0) {
    throw new AppError('Provide at least one field to update', 400);
  }

  assertCompetitionRules({ ...existing, ...updates });

  const updated = await competitionRepository.updateCompetition(competitionId, updates);
  return user.role === 'Admin' ? updated : forOrganizer(updated);
};

const deleteCompetition = async (user, competitionId) => {
  const existing = await getExistingOrFail(competitionId);
  assertCanModify(user, existing, 'delete');

  await competitionRepository.deleteCompetition(competitionId);
};

// ---------- Admin ----------

const getCompetitionsForAdmin = async (status, query = {}) => {
  let competitions;

  if (status) {
    competitions = await competitionRepository.getCompetitionsByStatus(status);
  } else {
    const groups = await Promise.all(
      STATUS_VALUES.map((value) => competitionRepository.getCompetitionsByStatus(value))
    );
    competitions = groups.flat();
  }

  const { items, pagination } = paginate(newestFirst(competitions), query.page, query.limit);
  return { competitions: await attachOrganizers(items), pagination };
};

// decision: 'approve' or 'reject'
const reviewCompetition = async (competitionId, decision, reason, adminId) => {
  const existing = await getExistingOrFail(competitionId);

  if (existing.status !== COMPETITION_STATUS.PENDING) {
    throw new AppError(
      `Only pending competitions can be reviewed. This one is already ${existing.status}.`,
      409
    );
  }

  const dbDecision =
    decision === 'approve' ? COMPETITION_STATUS.APPROVED : COMPETITION_STATUS.REJECTED;

  // Member 3's operation records reviewedAt and reviewedBy
  return competitionRepository.reviewCompetition(competitionId, dbDecision, reason, adminId);
};

module.exports = {
  getApprovedCompetitions,
  getApprovedCompetitionById,
  getAllApprovedCompetitions,
  getApprovedCompetitionMap,
  submitCompetition,
  getMySubmissions,
  updateCompetition,
  deleteCompetition,
  getCompetitionsForAdmin,
  reviewCompetition,
};
