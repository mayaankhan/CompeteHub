// A custom error we can throw on purpose, with an HTTP status code
class AppError extends Error {
  constructor(message, statusCode = 500, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true; // means: "expected error, safe to show message"
  }
}

module.exports = AppError;