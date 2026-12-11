
const { body, param, query } = require('express-validator');
const {
  CATEGORIES,
  MODES,
  STATUS_VALUES,
  EDITABLE_FIELDS,
} = require('../config/constants');

// Seed/other ids may not be UUIDs, so accept safe id characters only
const ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;

// Full ISO datetime with seconds and a trailing Z, e.g. 2027-03-01T18:00:00Z
// (this is what Member 3's schema requires)
const ISO_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?Z$/;
const isIsoDateTime = (value) =>
  typeof value === 'string' && ISO_DATETIME.test(value) && !Number.isNaN(Date.parse(value));

const DATETIME_MESSAGE = 'must be a full ISO 8601 date and time ending in Z, e.g. 2027-03-01T18:00:00Z';
const QUERY_DATE_MESSAGE = 'must be a valid ISO 8601 date, e.g. 2027-01-31 or 2027-01-31T18:00:00Z';

const idParamRules = [
  param('id').matches(ID_PATTERN).withMessage('Invalid competition id'),
];

// isCreate = true  -> required fields must be present
// isCreate = false -> every field is optional (partial update)
// Cross-field rules (deadline <= start <= end, location for Onsite/Hybrid)
// are checked in the service, using the merged data.
const competitionBodyRules = (isCreate) => {
  const field = (name) => (isCreate ? body(name) : body(name).optional());

  return [
    field('title')
      .isString().withMessage('Title must be text').bail()
      .trim()
      .isLength({ min: 3, max: 150 }).withMessage('Title must be 3 to 150 characters'),

    field('description')
      .isString().withMessage('Description must be text').bail()
      .trim()
      .isLength({ min: 10, max: 5000 }).withMessage('Description must be 10 to 5000 characters'),

    field('category')
      .isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),

    field('eligibility')
      .isString().withMessage('Eligibility must be text').bail()
      .trim()
      .isLength({ min: 3, max: 1000 }).withMessage('Eligibility must be 3 to 1000 characters'),

    field('mode')
      .isIn(MODES).withMessage(`Mode must be one of: ${MODES.join(', ')}`),

    field('registrationDeadline')
      .custom(isIsoDateTime).withMessage(`Registration deadline ${DATETIME_MESSAGE}`).bail()
      .custom((value, { req }) => {
        // Admins may edit existing competitions without being forced to push back past deadlines
        if (!isCreate && req.user?.role === 'Admin') return true;
        return Date.parse(value) > Date.now();
      })
      .withMessage('Registration deadline must be in the future'),

    field('startDate')
      .custom(isIsoDateTime).withMessage(`Start date ${DATETIME_MESSAGE}`),

    field('endDate')
      .custom(isIsoDateTime).withMessage(`End date ${DATETIME_MESSAGE}`),

    // Always optional
    body('location')
      .optional()
      .isString().withMessage('Location must be text').bail()
      .trim()
      .isLength({ max: 200 }).withMessage('Location must be at most 200 characters'),

    body('registrationUrl')
      .optional()
      .isString().withMessage('Registration URL must be text').bail()
      .trim()
      .isURL({ protocols: ['http', 'https'], require_protocol: true })
      .withMessage('Registration URL must be a valid http(s) link').bail()
      .isLength({ max: 500 }).withMessage('Registration URL is too long'),

    body('requiredSkills')
      .optional()
      .isArray({ max: 20 }).withMessage('Required skills must be an array of up to 20 items'),
    body('requiredSkills.*')
      .isString().withMessage('Each skill must be text').bail()
      .trim()
      .notEmpty().withMessage('Skills cannot be empty')
      .isLength({ max: 50 }).withMessage('Each skill must be at most 50 characters'),
  ];
};

const createCompetitionRules = competitionBodyRules(true);

const updateCompetitionRules = [
  ...competitionBodyRules(false),
  body().custom((value, { req }) =>
    EDITABLE_FIELDS.some((name) => req.body?.[name] !== undefined)
  ).withMessage('Provide at least one field to update'),
];

// NOTE: query values are only validated here (not sanitized),
// because Express 5 does not keep changes made to req.query.
const pagingRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a whole number of 1 or more'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be between 1 and 50'),
];

const listCompetitionsRules = [
  query('search').optional().isString().isLength({ max: 100 }).withMessage('search must be at most 100 characters'),
  query('category').optional().isIn(CATEGORIES).withMessage(`category must be one of: ${CATEGORIES.join(', ')}`),
  query('mode').optional().isIn(MODES).withMessage(`mode must be one of: ${MODES.join(', ')}`),
  query('deadlineFrom').optional().isISO8601({ strict: true }).withMessage(`deadlineFrom ${QUERY_DATE_MESSAGE}`),
  query('deadlineTo').optional().isISO8601({ strict: true }).withMessage(`deadlineTo ${QUERY_DATE_MESSAGE}`),
  query('upcoming').optional().isBoolean().withMessage('upcoming must be true or false'),
  query('sort').optional().isIn(['deadline', 'newest']).withMessage('sort must be deadline or newest'),
  ...pagingRules,
];

const statusQueryRules = [
  query('status').optional().isIn(STATUS_VALUES).withMessage(`status must be one of: ${STATUS_VALUES.join(', ')}`),
  ...pagingRules,
];

// Member 3's reviewCompetition() requires a reason when rejecting
const rejectCompetitionRules = [
  body('reason')
    .isString().withMessage('A rejection reason is required').bail()
    .trim()
    .notEmpty().withMessage('A rejection reason is required')
    .isLength({ max: 500 }).withMessage('Reason must be at most 500 characters'),
];

module.exports = {
  idParamRules,
  createCompetitionRules,
  updateCompetitionRules,
  listCompetitionsRules,
  statusQueryRules,
  rejectCompetitionRules,
};
