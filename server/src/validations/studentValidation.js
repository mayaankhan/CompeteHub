const { body, query } = require('express-validator');

const ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;
const REGISTRATION_STATUSES = ['Registered', 'Completed', 'Cancelled'];

// Body: { "competitionId": "..." } (used to save or register)
const competitionIdBodyRules = [
  body('competitionId')
    .isString().withMessage('competitionId is required').bail()
    .trim()
    .matches(ID_PATTERN).withMessage('Invalid competition id'),
];

// A student can only move a registration to Completed or Cancelled.
// (To register again after cancelling, use POST /api/registrations.)
const updateRegistrationRules = [
  body('status')
    .isIn(['Completed', 'Cancelled'])
    .withMessage('Status must be Completed or Cancelled'),
];

const registrationListRules = [
  query('status')
    .optional()
    .isIn(REGISTRATION_STATUSES)
    .withMessage(`status must be one of: ${REGISTRATION_STATUSES.join(', ')}`),
];

const deadlinesQueryRules = [
  query('days').optional().isInt({ min: 1, max: 60 }).withMessage('days must be between 1 and 60'),
];

module.exports = {
  competitionIdBodyRules,
  updateRegistrationRules,
  registrationListRules,
  deadlinesQueryRules,
};