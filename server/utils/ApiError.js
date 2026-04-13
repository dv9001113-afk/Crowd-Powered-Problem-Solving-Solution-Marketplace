/**
 * Custom API Error class.
 * Extends the native Error to carry an HTTP status code
 * and an `isOperational` flag for the centralized error handler.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
