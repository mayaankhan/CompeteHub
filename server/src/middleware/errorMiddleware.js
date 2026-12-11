
const { sendError } = require('../utils/responseHandler');

const AWS_SERVICE_ERRORS = {
  s3: 'Certificate storage service is temporarily unavailable',
  sns: 'Email reminder service is temporarily unavailable',
};

// AWS/DynamoDB problems we want to report as "service unavailable"
const DATABASE_ERROR_NAMES = [
  'CredentialsProviderError',
  'TokenProviderError',
  'ExpiredTokenException',
  'ResourceNotFoundException',
  'AccessDeniedException',
  'ThrottlingException',
  'ProvisionedThroughputExceededException',
  'RequestLimitExceeded',
  'ServiceUnavailable',
  'TimeoutError',
];

// AWS SDK service errors carry a "$metadata" object
const isDatabaseError = (err) =>
  !err.awsService && (Boolean(err.$metadata) || DATABASE_ERROR_NAMES.includes(err.name));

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

  // A conditional write failed: the record changed or no longer exists
  if (err.name === 'ConditionalCheckFailedException') {
    return sendError(
      res,
      409,
      'The record was changed or no longer exists. Please refresh and try again.'
    );
  }

  // Non-database AWS services (S3, SNS): report service-specific unavailability
  if (err.awsService && AWS_SERVICE_ERRORS[err.awsService]) {
    console.error(`${err.awsService.toUpperCase()} error:`, err.name, '-', err.message);
    return sendError(res, 503, AWS_SERVICE_ERRORS[err.awsService]);
  }

  // Database / AWS problems: log details here, hide them from the client
  if (isDatabaseError(err)) {
    console.error('Database error:', err.name, '-', err.message);
    return sendError(res, 503, 'Database service is temporarily unavailable');
  }

  // Unknown errors: log in the terminal, but hide details from the client
  console.error('Unexpected error:', err);
  return sendError(res, 500, 'Internal server error');
};

module.exports = errorHandler;
