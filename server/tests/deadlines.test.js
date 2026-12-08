const test = require('node:test');
const assert = require('node:assert/strict');
const { buildUpcomingDeadlines } = require('../src/utils/deadlines');

const DAY = 86400000;
const now = Date.parse('2027-01-01T00:00:00.000Z');
const at = (days) => new Date(now + days * DAY).toISOString();

const competitions = [
  { competitionId: 'c1', title: 'Soon', category: 'Programming', registrationDeadline: at(2), registrationUrl: 'https://a.example' },
  { competitionId: 'c2', title: 'Later', category: 'Design', registrationDeadline: at(10), registrationUrl: 'https://b.example' },
  { competitionId: 'c3', title: 'Past', category: 'Robotics', registrationDeadline: at(-1), registrationUrl: 'https://c.example' },
  { competitionId: 'c4', title: 'Unrelated', category: 'Business', registrationDeadline: at(3), registrationUrl: 'https://d.example' },
];

const ids = (list) => list.map((item) => item.competitionId);

test('only saved or registered competitions inside the window are returned', () => {
  const result = buildUpcomingDeadlines({
    savedCompetitionIds: ['c1', 'c2', 'c3'],
    competitions,
    days: 7,
    now,
  });
  assert.deepEqual(ids(result), ['c1']);
  assert.equal(result[0].daysLeft, 2);
});

test('a wider window includes later deadlines, sorted soonest first', () => {
  const result = buildUpcomingDeadlines({
    savedCompetitionIds: ['c2', 'c1'],
    competitions,
    days: 14,
    now,
  });
  assert.deepEqual(ids(result), ['c1', 'c2']);
});

test('only registrations with status Registered count', () => {
  const registrations = [
    { competitionId: 'c1', status: 'Cancelled' },
    { competitionId: 'c2', status: 'Completed' },
    { competitionId: 'c4', status: 'Registered' },
  ];
  const result = buildUpcomingDeadlines({ registrations, competitions, days: 14, now });
  assert.deepEqual(ids(result), ['c4']);
  assert.equal(result[0].isRegistered, true);
  assert.equal(result[0].isSaved, false);
});

test('a competition that is both saved and registered is flagged for both', () => {
  const result = buildUpcomingDeadlines({
    savedCompetitionIds: ['c1'],
    registrations: [{ competitionId: 'c1', status: 'Registered' }],
    competitions,
    days: 7,
    now,
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].isSaved, true);
  assert.equal(result[0].isRegistered, true);
});

test('competitions the student does not track are never returned', () => {
  const result = buildUpcomingDeadlines({ competitions, days: 60, now });
  assert.deepEqual(result, []);
});

test('past deadlines are excluded even when saved', () => {
  const result = buildUpcomingDeadlines({
    savedCompetitionIds: ['c3'],
    competitions,
    days: 60,
    now,
  });
  assert.deepEqual(result, []);
});