
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  filterAndSortCompetitions,
  paginate,
  assertCompetitionRules,
} = require('../src/utils/competitionFilters');

const inDays = (days) => new Date(Date.now() + days * 86400000).toISOString();

const sample = [
  { competitionId: '1', title: 'AI Hackathon 2026', category: 'Hackathons', mode: 'Online',
    registrationDeadline: inDays(10), createdAt: inDays(-5) },
  { competitionId: '2', title: 'Web Programming Contest', category: 'Programming', mode: 'Onsite',
    registrationDeadline: inDays(3), createdAt: inDays(-1) },
  { competitionId: '3', title: 'Old Robotics Cup', category: 'Robotics', mode: 'Onsite',
    registrationDeadline: inDays(-2), createdAt: inDays(-20) },
];

const ids = (list) => list.map((c) => c.competitionId);

test('search is case-insensitive and matches the title', () => {
  assert.deepEqual(ids(filterAndSortCompetitions(sample, { search: 'HACKATHON' })), ['1']);
});

test('filters by category', () => {
  assert.deepEqual(ids(filterAndSortCompetitions(sample, { category: 'Programming' })), ['2']);
});

test('filters by mode', () => {
  assert.deepEqual(ids(filterAndSortCompetitions(sample, { mode: 'Onsite' })), ['3', '2']);
});

test('upcoming=true hides competitions whose deadline has passed', () => {
  assert.deepEqual(ids(filterAndSortCompetitions(sample, { upcoming: 'true' })), ['2', '1']);
});

test('default sort puts the soonest deadline first', () => {
  assert.deepEqual(ids(filterAndSortCompetitions(sample, {})), ['3', '2', '1']);
});

test('sort=newest puts the latest created first', () => {
  assert.deepEqual(ids(filterAndSortCompetitions(sample, { sort: 'newest' })), ['2', '1', '3']);
});

test('deadlineTo with a date only includes the whole day', () => {
  const list = [{ competitionId: 'x', title: 'Late', registrationDeadline: '2026-12-31T20:00:00.000Z' }];
  assert.equal(filterAndSortCompetitions(list, { deadlineTo: '2026-12-31' }).length, 1);
  assert.equal(filterAndSortCompetitions(list, { deadlineTo: '2026-12-30' }).length, 0);
});

test('deadlineFrom excludes earlier deadlines', () => {
  const result = filterAndSortCompetitions(sample, { deadlineFrom: inDays(5) });
  assert.deepEqual(ids(result), ['1']);
});

test('paginate returns the right slice and totals', () => {
  const result = paginate([1, 2, 3, 4, 5], 2, 2);
  assert.deepEqual(result.items, [3, 4]);
  assert.deepEqual(result.pagination, { page: 2, limit: 2, total: 5, totalPages: 3 });
});

test('paginate falls back to safe defaults', () => {
  const result = paginate([1, 2, 3], 'abc', '9999');
  assert.equal(result.pagination.page, 1);
  assert.equal(result.pagination.limit, 50);
});

const validDates = {
  registrationDeadline: '2027-03-01T18:00:00.000Z',
  startDate: '2027-03-10T09:00:00.000Z',
  endDate: '2027-03-12T17:00:00.000Z',
};

test('rules reject a registration deadline after the start date', () => {
  assert.throws(
    () => assertCompetitionRules({ ...validDates, mode: 'Online', registrationDeadline: '2027-03-11T00:00:00.000Z' }),
    /Registration deadline cannot be after/
  );
});

test('rules reject an end date before the start date', () => {
  assert.throws(
    () => assertCompetitionRules({ ...validDates, mode: 'Online', endDate: '2027-03-09T00:00:00.000Z' }),
    /End date cannot be before/
  );
});

test('rules require a location for Onsite and Hybrid', () => {
  assert.throws(() => assertCompetitionRules({ ...validDates, mode: 'Onsite' }), /Location is required/);
  assert.throws(() => assertCompetitionRules({ ...validDates, mode: 'Hybrid', location: '  ' }), /Location is required/);
});

test('rules accept valid data (Online needs no location)', () => {
  assert.doesNotThrow(() => assertCompetitionRules({ ...validDates, mode: 'Online' }));
  assert.doesNotThrow(() => assertCompetitionRules({ ...validDates, mode: 'Hybrid', location: 'Main Campus' }));
});
