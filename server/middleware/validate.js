const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Validation Middleware
 * Runs after express-validator check chains.
 * If errors exist, throws a 400 with all error messages.
 */
const validate = (req, _res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg);
    return next(new ApiError(400, messages.join('. ')));
  }

  next();
};

module.exports = validate;
