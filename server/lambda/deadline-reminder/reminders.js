const DAY_MS = 86400000;
const DEFAULT_REMINDER_DAYS = [3, 1];

// "3,1" or [3, 1] -> [3, 1]. Whole numbers from 1 to 60 only.
const parseReminderDays = (value) => {
  const parts = Array.isArray(value) ? value : String(value ?? '').split(',');

  const days = [
    ...new Set(
      parts
        .map((part) => Number.parseInt(String(part).trim(), 10))
        .filter((day) => Number.isInteger(day) && day >= 1 && day <= 60)
    ),
  ];

  return days.length > 0 ? days : DEFAULT_REMINDER_DAYS;
};

// Decides who gets which reminder.
//   competitions  : approved competitions closing soon
//   registrations : { studentId, competitionId } with status "Registered"
//   saved         : { studentId, competitionId }
// A competition is "due" when the days left (rounded up) is in reminderDays,
// for example 3 days before and 1 day before the deadline.
const buildReminders = ({
  competitions = [],
  registrations = [],
  saved = [],
  now = Date.now(),
  reminderDays = DEFAULT_REMINDER_DAYS,
}) => {
  const wanted = new Set(reminderDays);
  const due = new Map();

  competitions.forEach((competition) => {
    const deadline = Date.parse(competition.registrationDeadline);
    if (Number.isNaN(deadline) || deadline < now) return;

    const daysLeft = Math.ceil((deadline - now) / DAY_MS);
    if (wanted.has(daysLeft)) {
      due.set(competition.competitionId, { ...competition, daysLeft });
    }
  });

  const students = new Map();

  const add = (studentId, competitionId, reason) => {
    const competition = due.get(competitionId);
    if (!competition) return;

    if (!students.has(studentId)) students.set(studentId, new Map());
    const items = students.get(studentId);

    const entry = items.get(competitionId) || { competition, saved: false, registered: false };
    entry[reason] = true;
    items.set(competitionId, entry);
  };

  registrations.forEach((r) => add(r.studentId, r.competitionId, 'registered'));
  saved.forEach((s) => add(s.studentId, s.competitionId, 'saved'));

  return [...students.entries()].map(([studentId, items]) => ({
    studentId,
    items: [...items.values()].sort(
      (a, b) =>
        Date.parse(a.competition.registrationDeadline) -
        Date.parse(b.competition.registrationDeadline)
    ),
  }));
};

// Titles are typed by organizers, so remove line breaks and control characters
const clean = (value, max = 150) =>
  String(value ?? '')
    .replace(/[\u0000-\u001f\u007f-\u009f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

const formatDeadline = (iso, timeZone) => {
  try {
    return new Date(iso).toLocaleString('en-GB', { timeZone, dateStyle: 'medium', timeStyle: 'short' });
  } catch (error) {
    return new Date(iso).toUTCString();
  }
};

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

// Plain-text email. (SNS adds its own unsubscribe link at the bottom.)
const formatReminderMessage = (reminder, timeZone = 'Asia/Karachi') => {
  const count = reminder.items.length;
  const subject = `CompeteHub: ${plural(count, 'registration deadline')} coming up`;

  const lines = [
    'Hello,',
    '',
    count === 1
      ? 'A competition you are tracking on CompeteHub closes soon:'
      : 'Competitions you are tracking on CompeteHub close soon:',
    '',
  ];

  reminder.items.forEach((item, index) => {
    const competition = item.competition;

    lines.push(`${index + 1}. ${clean(competition.title)}`);
    lines.push(
      `   Deadline: ${formatDeadline(competition.registrationDeadline, timeZone)} (${timeZone}), ${plural(competition.daysLeft, 'day')} left`
    );
    lines.push(
      item.registered
        ? "   Status: you registered your interest on CompeteHub. Remember to finish your registration on the organizer's website."
        : '   Status: saved on CompeteHub.'
    );
    if (competition.registrationUrl) {
      lines.push(`   Register: ${clean(competition.registrationUrl, 500)}`);
    }
    lines.push('');
  });

  lines.push('Good luck!', 'CompeteHub');

  return { subject, message: lines.join('\n') };
};

module.exports = { buildReminders, formatReminderMessage, parseReminderDays, DEFAULT_REMINDER_DAYS };