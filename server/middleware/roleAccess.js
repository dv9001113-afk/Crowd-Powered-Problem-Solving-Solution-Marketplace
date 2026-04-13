const ApiError = require('../utils/ApiError');

/**
 * Role-Based Access Control Middleware Factory
 *
 * Usage:  router.post('/admin-only', protect, authorize('admin'), handler)
 *
 * @param  {...String} roles - Allowed roles (e.g. 'admin', 'creator')
 * @returns {Function} Express middleware
 */
const authorize = (...roles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          `Role '${req.user.role}' is not authorized to access this resource`
        )
      );
    }

    next();
  };
};

module.exports = authorize;
