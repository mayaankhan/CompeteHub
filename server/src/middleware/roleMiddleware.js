const AppError = require('../utils/AppError');

// Usage: authorizeRoles('Admin')  or  authorizeRoles('Organizer', 'Admin')
// Must run AFTER protect, because it reads req.user
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    next();
  };
};

module.exports = { authorizeRoles };