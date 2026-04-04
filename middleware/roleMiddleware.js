const ApiError = require('../utils/ApiError');

const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return next(new ApiError(401, 'Authentication required'));
    }

    if (allowedRoles.includes('all') || allowedRoles.includes(req.user.role)) {
      return next();
    }

    return next(new ApiError(403, `Access denied. Required roles: ${allowedRoles.join(', ')}. Your role: ${req.user.role}`));
  };
};

module.exports = roleMiddleware;