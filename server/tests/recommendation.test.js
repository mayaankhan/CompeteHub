const test = require('node:test');
const assert = require('node:assert/strict');
const {
  scoreCompetition,
  recommendCompetitions,
  parseLimit,
} = require('../src/services/recommendationService');

const inDays = (days) => new Date(Date.now() + days * 86400000).toISOString();

const student = {
  interests: ['Artificial Intelligence', 'Web Development'],
  skills: ['React', 'JavaScript', 'Python'],
};

const webContest = {
  competitionId: 'a', title: 'Web App Contest', category: 'Programming',
  requiredSkills: ['React', 'JavaScript', 'Node.js'], registrationDeadline: inDays(10),
};
const aiChallenge = {
  competitionId: 'b', title: 'AI Challenge', category: 'Artificial Intelligence',
  requiredSkills: ['Python', 'TensorFlow'], registrationDeadline: inDays(5),
};
const businessPitch = {
  competitionId: 'c', title: 'Business Pitch', category: 'Business',
  requiredSkills: [], registrationDeadline: inDays(5),
};
const expiredContest = {
  competitionId: 'd', title: 'Expired Programming Contest', category: 'Programming',
  requiredSkills: ['React'], registrationDeadline: inDays(-3),
};

test('category match (40) plus proportional skill match (2 of 3 = 33)', () => {
  const result = scoreCompetition(student, webContest);
  assert.equal(result.matchScore, 73);
  assert.deepEqual(result.matchedInterests, ['Web Development']);
  assert.deepEqual(result.matchedSkills, ['React', 'JavaScript']);
  assert.deepEqual(result.missingSkills, ['Node.js']);
  assert.match(result.explanation, /Web Development/);
  assert.match(result.explanation, /2 of 3 required skills/);
});

test('interest keywords map to categories (Machine Learning -> AI)', () => {
  const result = scoreCompetition({ interests: ['Machine Learning'], skills: [] }, aiChallenge);
  assert.equal(result.matchScore, 40);
});

test('skills are compared ignoring upper/lower case', () => {
  const result = scoreCompetition({ interests: [], skills: ['react', ' JAVASCRIPT '] }, webContest);
  assert.deepEqual(result.matchedSkills, ['React', 'JavaScript']);
  assert.equal(result.matchScore, 33);
});

test('singular/plural category names still match (Hackathon vs Hackathons)', () => {
  const seedStyle = { title: 'Cloud Hack', category: 'Hackathon', requiredSkills: [] };
  const result = scoreCompetition({ interests: ['Hackathons'], skills: [] }, seedStyle);
  assert.equal(result.matchScore, 40);
});

test('an interest appearing in the title gives the +10 bonus', () => {
  const result = scoreCompetition(
    { interests: ['Blockchain'], skills: [] },
    { title: 'Blockchain Builders', category: 'Other', requiredSkills: [] }
  );
  assert.equal(result.matchScore, 10);
});

test('nothing in common gives a score of 0', () => {
  assert.equal(scoreCompetition(student, businessPitch).matchScore, 0);
});

test('results are ranked by score and skip expired or unmatched competitions', () => {
  const results = recommendCompetitions(student, [businessPitch, aiChallenge, expiredContest, webContest]);
  assert.deepEqual(results.map((r) => r.competition.competitionId), ['a', 'b']);
  assert.equal(results[0].matchScore, 73);
  assert.equal(results[1].matchScore, 65);
});

test('equal scores are ordered by the soonest deadline', () => {
  const first = { competitionId: 'x', title: 'X', category: 'Programming', requiredSkills: [], registrationDeadline: inDays(2) };
  const second = { competitionId: 'y', title: 'Y', category: 'Programming', requiredSkills: [], registrationDeadline: inDays(8) };
  const results = recommendCompetitions({ interests: ['Programming'], skills: [] }, [second, first]);
  assert.deepEqual(results.map((r) => r.competition.competitionId), ['x', 'y']);
});

test('limit is respected', () => {
  const results = recommendCompetitions(student, [aiChallenge, webContest], { limit: 1 });
  assert.equal(results.length, 1);
});

test('excludeIds hides competitions the student already registered for', () => {
  const results = recommendCompetitions(student, [aiChallenge, webContest], {
    excludeIds: new Set(['a']),
  });
  assert.deepEqual(results.map((r) => r.competition.competitionId), ['b']);
});

test('an empty profile gets no recommendations', () => {
  assert.deepEqual(recommendCompetitions({ interests: [], skills: [] }, [webContest, aiChallenge]), []);
});

test('parseLimit uses safe defaults', () => {
  assert.equal(parseLimit(undefined), 10);
  assert.equal(parseLimit('abc'), 10);
  assert.equal(parseLimit('5'), 5);
  assert.equal(parseLimit('999'), 20);
});