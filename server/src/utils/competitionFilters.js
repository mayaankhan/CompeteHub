
const AppError = require('./AppError');
const { LOCATION_REQUIRED_MODES } = require('../config/constants');

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;
const LAST = Number.MAX_SAFE_INTEGER; // items with a missing date go to the end

const normalizeText = (value) => String(value || '').trim().toLowerCase();

const toTime = (value) => {
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : time;
};

// "2027-01-31" used as an upper limit should include the whole day
const toRangeEnd = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) ? toTime(`${value}T23:59:59.999Z`) : toTime(value);

const filterAndSortCompetitions = (competitions, filters = {}) => {
  const search = normalizeText(filters.search);
  const from = filters.deadlineFrom ? toTime(filters.deadlineFrom) : null;
  const to = filters.deadlineTo ? toRangeEnd(filters.deadlineTo) : null;
  const onlyUpcoming = ['true', '1'].includes(String(filters.upcoming).toLowerCase());
  const now = Date.now();

  const filtered = competitions.filter((competition) => {
    if (search && !normalizeText(competition.title).includes(search)) return false;
    if (filters.category && competition.category !== filters.category) return false;
    if (filters.mode && competition.mode !== filters.mode) return false;

    const deadline = toTime(competition.registrationDeadline);
    if (from !== null && (deadline === null || deadline < from)) return false;
    if (to !== null && (deadline === null || deadline > to)) return false;
    if (onlyUpcoming && (deadline === null || deadline < now)) return false;

    return true;
  });

  const sorted = [...filtered];

  if (filters.sort === 'newest') {
    sorted.sort((a, b) => (toTime(b.createdAt) ?? 0) - (toTime(a.createdAt) ?? 0));
  } else {
    // default: soonest deadline first
    sorted.sort(
      (a, b) =>
        (toTime(a.registrationDeadline) ?? LAST) - (toTime(b.registrationDeadline) ?? LAST)
    );
  }

  return sorted;
};

const paginate = (items, page, limit) => {
  const currentPage = Math.max(parseInt(page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(parseInt(limit, 10) || DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE);
  const total = items.length;
  const start = (currentPage - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    pagination: {
      page: currentPage,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
};

const fail = (field, message) => {
  throw new AppError(message, 400, [{ field, message }]);
};

// Cross-field rules (same rules as Member 3's schema).
// Called with the full competition (for updates: existing data + changes).
const assertCompetitionRules = (competition) => {
  const deadline = toTime(competition.registrationDeadline);
  const start = toTime(competition.startDate);
  const end = toTime(competition.endDate);

  if (deadline !== null && start !== null && deadline > start) {
    fail('registrationDeadline', 'Registration deadline cannot be after the event start date');
  }

  if (start !== null && end !== null && end < start) {
    fail('endDate', 'End date cannot be before start date');
  }

  if (
    LOCATION_REQUIRED_MODES.includes(competition.mode) &&
    !String(competition.location || '').trim()
  ) {
    fail('location', 'Location is required for Onsite and Hybrid competitions');
  }
};

module.exports = { filterAndSortCompetitions, paginate, assertCompetitionRules };
