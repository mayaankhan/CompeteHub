const { validationResult } = require('express-validator');
const { sendError } = require('../utils/responseHandler');

// Runs after the validation rules. Stops the request if anything is invalid.
const validate = (req, res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return sendError(res, 400, 'Validation failed', errors);
  }

  next();
};

module.exports = validate;