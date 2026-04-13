const ApiError = require('../utils/ApiError');

/**
 * Centralized Error Handling Middleware
 *
 * Catches all errors thrown via next(err) and returns a
 * consistent JSON response. Distinguishes between operational
 * errors (expected) and programming errors (unexpected).
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  let error = { ...err, message: err.message };

  // Log the full error in development
  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Error:', err);
  }

  // ─── Mongoose bad ObjectId ────────────────────────────
  if (err.name === 'CastError') {
    error = new ApiError(400, `Invalid ${err.path}: ${err.value}`);
  }

  // ─── Mongoose duplicate key ───────────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue).join(', ');
    error = new ApiError(409, `Duplicate value for field(s): ${field}`);
  }

  // ─── Mongoose validation error ────────────────────────
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    error = new ApiError(400, messages.join('. '));
  }

  // ─── express-validator errors ─────────────────────────
  if (err.array && typeof err.array === 'function') {
    const messages = err.array().map((e) => e.msg);
    error = new ApiError(400, messages.join('. '));
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
