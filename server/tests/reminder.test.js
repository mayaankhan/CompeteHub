const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildReminders,
  formatReminderMessage,
  parseReminderDays,
} = require('../lambda/deadline-reminder/reminders');
const {
  buildFilterPolicy,
  findEmailSubscriptions,
  summarizeSubscriptions,
} = require('../src/utils/reminderHelpers');

const NOW = Date.parse('2027-01-01T00:00:00.000Z');
const inHours = (hours) => new Date(NOW + hours * 3600000).toISOString();

const competitions = [
  { competitionId: 'c3', title: 'Three Days Left', registrationDeadline: inHours(60), registrationUrl: 'https://a.example' }, // 2.5 days -> 3
  { competitionId: 'c2', title: 'Two Days Left', registrationDeadline: inHours(36), registrationUrl: 'https://b.example' },   // 1.5 days -> 2
  { competitionId: 'c1', title: 'One Day Left', registrationDeadline: inHours(12), registrationUrl: 'https://c.example' },    // 0.5 days -> 1
  { competitionId: 'cp', title: 'Already Closed', registrationDeadline: inHours(-5), registrationUrl: 'https://d.example' },
  { competitionId: 'cf', title: 'Far Away', registrationDeadline: inHours(240), registrationUrl: 'https://e.example' },
];

const idsOf = (reminder) => reminder.items.map((item) => item.competition.competitionId);

test('only competitions with 3 or 1 days left are due (default), never past or far ones', () => {
  const registrations = ['c3', 'c2', 'c1', 'cp', 'cf'].map((id) => ({ studentId: 's1', competitionId: id }));
  const result = buildReminders({ competitions, registrations, now: NOW });
  assert.equal(result.length, 1);
  assert.deepEqual(idsOf(result[0]), ['c1', 'c3']); // soonest deadline first
});

test('custom reminder days are respected', () => {
  const registrations = [{ studentId: 's1', competitionId: 'c2' }];
  const result = buildReminders({ competitions, registrations, now: NOW, reminderDays: [2] });
  assert.deepEqual(idsOf(result[0]), ['c2']);
});

test('reminders are grouped per student and flag saved and registered', () => {
  const registrations = [{ studentId: 's1', competitionId: 'c3' }];
  const saved = [
    { studentId: 's1', competitionId: 'c3' },
    { studentId: 's2', competitionId: 'c3' },
  ];
  const result = buildReminders({ competitions, registrations, saved, now: NOW });

  const s1 = result.find((r) => r.studentId === 's1');
  const s2 = result.find((r) => r.studentId === 's2');

  assert.equal(result.length, 2);
  assert.deepEqual([s1.items[0].registered, s1.items[0].saved], [true, true]);
  assert.deepEqual([s2.items[0].registered, s2.items[0].saved], [false, true]);
});

test('nobody tracks the due competitions, so nobody is reminded', () => {
  assert.deepEqual(buildReminders({ competitions, registrations: [], saved: [], now: NOW }), []);
});

test('the email names the competition, the days left and the registration link', () => {
  const reminder = {
    studentId: 's1',
    items: [
      {
        competition: { title: 'AI Hack', registrationDeadline: inHours(60), registrationUrl: 'https://a.example', daysLeft: 3 },
        registered: true,
        saved: false,
      },
    ],
  };
  const { subject, message } = formatReminderMessage(reminder);

  assert.equal(subject, 'CompeteHub: 1 registration deadline coming up');
  assert.ok(subject.length <= 100);
  assert.match(message, /1\. AI Hack/);
  assert.match(message, /3 days left/);
  assert.match(message, /https:\/\/a\.example/);
  assert.match(message, /finish your registration/);
});

test('line breaks in titles cannot inject lines into the email; subject pluralizes', () => {
  const item = (title, daysLeft) => ({
    competition: { title, registrationDeadline: inHours(12), registrationUrl: 'https://x.example', daysLeft },
    registered: false,
    saved: true,
  });
  const { subject, message } = formatReminderMessage({
    studentId: 's1',
    items: [item('Hack\nSecurity alert:\tclick here', 1), item('Second', 1)],
  });

  assert.equal(subject, 'CompeteHub: 2 registration deadlines coming up');
  assert.match(message, /1\. Hack Security alert: click here/);
  assert.match(message, /1 day left/);
  assert.equal(/[\u0000-\u0009\u000b-\u001f]/.test(message), false);
});

test('parseReminderDays accepts text or arrays and falls back to 3 and 1', () => {
  assert.deepEqual(parseReminderDays('3,1'), [3, 1]);
  assert.deepEqual(parseReminderDays(' 7 , 3, 3 , x, 0, 100'), [7, 3]);
  assert.deepEqual(parseReminderDays([2, 5]), [2, 5]);
  assert.deepEqual(parseReminderDays(undefined), [3, 1]);
  assert.deepEqual(parseReminderDays('abc'), [3, 1]);
});

test('the SNS filter policy targets one student', () => {
  assert.deepEqual(buildFilterPolicy('abc-123'), { studentId: ['abc-123'] });
});

test('email subscriptions are matched ignoring case and only for the email protocol', () => {
  const subscriptions = [
    { Protocol: 'email', Endpoint: 'Student@Example.com', SubscriptionArn: 'arn:aws:sns:x:1:t:1' },
    { Protocol: 'sms', Endpoint: 'student@example.com', SubscriptionArn: 'arn:aws:sns:x:1:t:2' },
    { Protocol: 'email', Endpoint: 'other@example.com', SubscriptionArn: 'arn:aws:sns:x:1:t:3' },
  ];
  const found = findEmailSubscriptions(subscriptions, ' student@example.com ');
  assert.equal(found.length, 1);
  assert.equal(found[0].SubscriptionArn, 'arn:aws:sns:x:1:t:1');
});

test('a confirmed subscription is reported as subscribed', () => {
  assert.deepEqual(summarizeSubscriptions([{ SubscriptionArn: 'arn:aws:sns:x:1:t:1' }]), {
    subscribed: true,
    pendingConfirmation: false,
  });
});

test('an unconfirmed subscription is reported as pending', () => {
  assert.deepEqual(summarizeSubscriptions([{ SubscriptionArn: 'PendingConfirmation' }]), {
    subscribed: false,
    pendingConfirmation: true,
  });
});

test('no subscription is reported as not subscribed', () => {
  assert.deepEqual(summarizeSubscriptions([]), { subscribed: false, pendingConfirmation: false });
});