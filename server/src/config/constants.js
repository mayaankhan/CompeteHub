// Shared constants

const CATEGORIES = [
  'Hackathons',
  'Programming',
  'Artificial Intelligence',
  'Cybersecurity',
  'Business',
  'Entrepreneurship',
  'Design',
  'Robotics',
  'Workshops',
  'Other',
];

// Same values as Member 3's database schema and seed data
const MODES = ['Online', 'Onsite', 'Hybrid'];
const LOCATION_REQUIRED_MODES = ['Onsite', 'Hybrid'];

const COMPETITION_STATUS = Object.freeze({
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
});

const STATUS_VALUES = Object.values(COMPETITION_STATUS);

// The ONLY fields a request body may write. Everything else
// (status, organizerId, competitionId, createdAt...) is ignored.
const EDITABLE_FIELDS = [
  'title',
  'description',
  'category',
  'requiredSkills',
  'eligibility',
  'registrationDeadline',
  'startDate',
  'endDate',
  'mode',
  'location',
  'registrationUrl',
];

const DATE_FIELDS = ['registrationDeadline', 'startDate', 'endDate'];

// Certificate uploads (achievements): 5 MB maximum
const MAX_CERTIFICATE_BYTES = 5 * 1024 * 1024;

module.exports = {
  CATEGORIES,
  MODES,
  LOCATION_REQUIRED_MODES,
  COMPETITION_STATUS,
  STATUS_VALUES,
  EDITABLE_FIELDS,
  DATE_FIELDS,
  MAX_CERTIFICATE_BYTES,
};