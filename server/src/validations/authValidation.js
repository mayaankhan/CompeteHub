const { body } = require('express-validator');

// Admin is NOT allowed here. Admin accounts are created by a controlled process.
const PUBLIC_ROLES = ['Student', 'Organizer'];

const registerValidation = [
  body('fullName')
    .trim()
    .notEmpty().withMessage('Full name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be 2 to 100 characters'),

  body('email')
    .trim()
    .toLowerCase()
    .isEmail().withMessage('A valid email is required'),

  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
    .matches(/\d/).withMessage('Password must contain a number'),

  body('confirmPassword')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match'),

  body('role')
    .optional()
    .isIn(PUBLIC_ROLES).withMessage('Role must be Student or Organizer'),

  body('skills')
    .optional()
    .isArray({ max: 30 }).withMessage('Skills must be an array'),
  body('skills.*')
    .isString().trim().notEmpty().isLength({ max: 50 })
    .withMessage('Each skill must be text up to 50 characters'),

  body('interests')
    .optional()
    .isArray({ max: 30 }).withMessage('Interests must be an array'),
  body('interests.*')
    .isString().trim().notEmpty().isLength({ max: 50 })
    .withMessage('Each interest must be text up to 50 characters'),
];

const loginValidation = [
  body('email')
    .trim()
    .toLowerCase()
    .isEmail().withMessage('A valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

module.exports = { registerValidation, loginValidation };