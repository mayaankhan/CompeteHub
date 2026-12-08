const DAY_MS = 86400000;

// Builds the "upcoming deadlines" list for one student.
//   savedCompetitionIds : ids the student saved
//   registrations       : the student's registration records
//   competitions        : approved competitions
//   days                : how far ahead to look
// Only registrations with status "Registered" count (Cancelled/Completed do not).
const buildUpcomingDeadlines = ({
  savedCompetitionIds = [],
  registrations = [],
  competitions = [],
  days = 7,
  now = Date.now(),
}) => {
  const savedIds = new Set(savedCompetitionIds);
  const registeredIds = new Set(
    registrations.filter((r) => r.status === 'Registered').map((r) => r.competitionId)
  );
  const limit = now + days * DAY_MS;

  const upcoming = [];

  competitions.forEach((competition) => {
    const isSaved = savedIds.has(competition.competitionId);
    const isRegistered = registeredIds.has(competition.competitionId);
    if (!isSaved && !isRegistered) return;

    const deadline = Date.parse(competition.registrationDeadline);
    if (Number.isNaN(deadline) || deadline < now || deadline > limit) return;

    upcoming.push({
      competitionId: competition.competitionId,
      title: competition.title,
      category: competition.category,
      registrationDeadline: competition.registrationDeadline,
      registrationUrl: competition.registrationUrl,
      daysLeft: Math.ceil((deadline - now) / DAY_MS),
      isSaved,
      isRegistered,
    });
  });

  return upcoming.sort(
    (a, b) => Date.parse(a.registrationDeadline) - Date.parse(b.registrationDeadline)
  );
};

module.exports = { buildUpcomingDeadlines };