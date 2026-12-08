// Simple rule-based recommendations. No machine learning, no external AI.
//
// Score (max 100):
//   +40  one of the student's interests matches the competition category
//   +50  student's skills match required skills (proportional)
//   +10  one of the student's interests appears in the title or required skills

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 20;
const LAST = Number.MAX_SAFE_INTEGER;

const POINTS = { category: 40, skills: 50, interestInText: 10 };

// Interests are free text, so each category has a few related keywords
const CATEGORY_KEYWORDS = {
  Hackathons: ['hackathon', 'hackathons', 'innovation'],
  Programming: [
    'programming', 'coding', 'software', 'web development', 'web dev',
    'app development', 'mobile development', 'competitive programming', 'algorithms',
  ],
  'Artificial Intelligence': [
    'ai', 'artificial intelligence', 'machine learning', 'ml', 'deep learning',
    'data science', 'computer vision', 'nlp',
  ],
  Cybersecurity: ['cybersecurity', 'cyber security', 'security', 'ethical hacking', 'cyber'],
  Business: ['business', 'marketing', 'finance', 'management'],
  Entrepreneurship: ['entrepreneurship', 'startup', 'startups'],
  Design: ['design', 'ui', 'ux', 'ui/ux', 'graphic design'],
  Robotics: ['robotics', 'robot', 'embedded', 'iot', 'electronics', 'automation'],
  Workshops: ['workshop', 'workshops', 'training'],
  Other: [],
};

const normalize = (value) => String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');

// [{ original: 'Web Development', key: 'web development' }, ...] without duplicates
const toEntries = (list) => {
  const seen = new Set();
  const entries = [];

  (Array.isArray(list) ? list : []).forEach((item) => {
    const key = normalize(item);
    if (key && !seen.has(key)) {
      seen.add(key);
      entries.push({ original: String(item).trim(), key });
    }
  });

  return entries;
};

const interestMatchesCategory = (interestKey, category) => {
  const categoryKey = normalize(category);
  if (!categoryKey) return false;

  if (interestKey === categoryKey) return true;
  if (categoryKey.length >= 4 && interestKey.includes(categoryKey)) return true;

  const keywords = CATEGORY_KEYWORDS[category] || [];
  return keywords.some(
    (keyword) => interestKey === keyword || (keyword.length >= 4 && interestKey.includes(keyword))
  );
};

const interestAppearsInText = (interestKey, competition) => {
  if (interestKey.length < 3) return false;
  const text = normalize([competition.title, ...(competition.requiredSkills || [])].join(' '));
  return text.includes(interestKey);
};

const buildExplanation = ({ matchedInterests, matchedSkills, missingSkills, requiredCount, textBonus }) => {
  const parts = [];

  if (matchedInterests.length > 0) {
    parts.push(`Matches your interest in ${matchedInterests.join(', ')}.`);
  } else if (textBonus > 0) {
    parts.push('Related to one of your interests.');
  }

  if (requiredCount > 0) {
    if (matchedSkills.length > 0) {
      parts.push(
        `You have ${matchedSkills.length} of ${requiredCount} required skills (${matchedSkills.join(', ')}).`
      );
    }
    if (missingSkills.length > 0) {
      parts.push(`Skills to learn: ${missingSkills.join(', ')}.`);
    }
  }

  return parts.join(' ');
};

// Scores ONE competition for ONE student. Returns matchScore 0 when nothing matches.
const scoreCompetition = (student, competition) => {
  const interests = toEntries(student?.interests);
  const skillKeys = new Set(toEntries(student?.skills).map((entry) => entry.key));
  const required = (competition.requiredSkills || []).map(String).filter((s) => s.trim());

  const matchedInterests = interests
    .filter((interest) => interestMatchesCategory(interest.key, competition.category))
    .map((interest) => interest.original);

  const matchedSkills = required.filter((skill) => skillKeys.has(normalize(skill)));
  const missingSkills = required.filter((skill) => !skillKeys.has(normalize(skill)));

  const categoryPoints = matchedInterests.length > 0 ? POINTS.category : 0;
  const skillPoints =
    required.length > 0 ? Math.round((POINTS.skills * matchedSkills.length) / required.length) : 0;
  const textBonus = interests.some((interest) => interestAppearsInText(interest.key, competition))
    ? POINTS.interestInText
    : 0;

  const hasAnyMatch = categoryPoints > 0 || matchedSkills.length > 0 || textBonus > 0;
  const matchScore = hasAnyMatch ? Math.min(100, categoryPoints + skillPoints + textBonus) : 0;

  return {
    matchScore,
    matchedInterests,
    matchedSkills,
    missingSkills,
    explanation: buildExplanation({
      matchedInterests,
      matchedSkills,
      missingSkills,
      requiredCount: required.length,
      textBonus,
    }),
  };
};

const parseLimit = (value) => {
  const limit = parseInt(value, 10);
  if (Number.isNaN(limit) || limit < 1) return DEFAULT_LIMIT;
  return Math.min(limit, MAX_LIMIT);
};

const deadlineTime = (competition) => {
  const time = Date.parse(competition.registrationDeadline);
  return Number.isNaN(time) ? LAST : time;
};

// Ranks competitions for a student: best score first, then soonest deadline.
// Skipped: competitions whose deadline has passed, and any id in excludeIds
// (used to hide competitions the student is already registered for).
const recommendCompetitions = (
  student,
  competitions,
  { limit = DEFAULT_LIMIT, excludeIds = new Set() } = {}
) => {
  const now = Date.now();

  return competitions
    .filter(
      (competition) =>
        !excludeIds.has(competition.competitionId) && deadlineTime(competition) >= now
    )
    .map((competition) => ({ competition, ...scoreCompetition(student, competition) }))
    .filter((result) => result.matchScore > 0)
    .sort(
      (a, b) =>
        b.matchScore - a.matchScore || deadlineTime(a.competition) - deadlineTime(b.competition)
    )
    .slice(0, limit);
};

module.exports = { scoreCompetition, recommendCompetitions, parseLimit };