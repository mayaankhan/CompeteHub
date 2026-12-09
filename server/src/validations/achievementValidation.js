
const { body, query } = require('express-validator');

const EDITABLE_FIELDS = ['competitionName', 'competitionDate', 'result', 'description'];

// Full ISO datetime with seconds and a trailing Z, e.g. 2026-11-20T09:00:00Z
// (this is what Member 3's schema requires)
const ISO_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?Z$/;
const isIsoDateTime = (value) =>
  typeof value === 'string' && ISO_DATETIME.test(value) && !Number.isNaN(Date.parse(value));

// isCreate = true  -> required fields must be present
// isCreate = false -> every field is optional (partial update)
const achievementBodyRules = (isCreate) => {
  const field = (name) => (isCreate ? body(name) : body(name).optional());

  return [
    field('competitionName')
      .isString().withMessage('Competition name must be text').bail()
      .trim()
      .isLength({ min: 2, max: 150 }).withMessage('Competition name must be 2 to 150 characters'),

    field('competitionDate')
      .custom(isIsoDateTime)
      .withMessage('Competition date must be a full ISO 8601 date and time ending in Z, e.g. 2026-11-20T09:00:00Z').bail()
      .custom((value) => Date.parse(value) <= Date.now())
      .withMessage('Competition date cannot be in the future'),

    field('result')
      .isString().withMessage('Result must be text').bail()
      .trim()
      .isLength({ min: 1, max: 100 }).withMessage('Result must be 1 to 100 characters'),

    body('description')
      .optional()
      .isString().withMessage('Description must be text').bail()
      .trim()
      .isLength({ max: 2000 }).withMessage('Description must be at most 2000 characters'),
  ];
};

const createAchievementRules = achievementBodyRules(true);

const updateAchievementRules = [
  ...achievementBodyRules(false),
  body().custom((value, { req }) =>
    EDITABLE_FIELDS.some((name) => req.body?.[name] !== undefined)
  ).withMessage('Provide at least one field to update'),
];

const downloadQueryRules = [
  query('download').optional().isBoolean().withMessage('download must be true or false'),
];

module.exports = { createAchievementRules, updateAchievementRules, downloadQueryRules };
