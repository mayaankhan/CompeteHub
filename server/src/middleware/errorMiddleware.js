const { sendError } = require('../utils/responseHandler');

// Last middleware in the app. Catches every error.
const errorHandler = (err, req, res, next) => {
  // Bad JSON body, e.g. a missing comma in Postman
  if (err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Invalid JSON in request body');
  }

  // Errors we threw on purpose are safe to show
  if (err.isOperational) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  // Unknown errors: log in the terminal, but hide details from the client
  console.error('Unexpected error:', err);
  return sendError(res, 500, 'Internal server error');
};

module.exports = errorHandler;