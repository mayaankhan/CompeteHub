const { body } = require('express-validator');

const PROFILE_FIELDS = ['fullName', 'skills', 'interests'];

const listRules = (name) => [
  body(name)
    .optional()
    .isArray({ max: 30 }).withMessage(`${name} must be an array of up to 30 items`),
  body(`${name}.*`)
    .isString().withMessage(`Each item in ${name} must be text`).bail()
    .trim()
    .notEmpty().withMessage(`Items in ${name} cannot be empty`)
    .isLength({ max: 50 }).withMessage(`Each item in ${name} must be at most 50 characters`),
];

const updateProfileRules = [
  body('fullName')
    .optional()
    .isString().withMessage('Full name must be text').bail()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be 2 to 100 characters'),
  ...listRules('skills'),
  ...listRules('interests'),
  body().custom((value, { req }) =>
    PROFILE_FIELDS.some((name) => req.body?.[name] !== undefined)
  ).withMessage('Provide at least one field to update'),
];

module.exports = { updateProfileRules };