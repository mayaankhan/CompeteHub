const jwt = require('jsonwebtoken');
const env = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const sanitizeUser = require('../utils/sanitizeUser');
const userRepository = require('../repositories/userRepository');

// Protects a route: the request must have "Authorization: Bearer <token>"
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError('Not authorized, no token provided', 401);
  }

  const token = header.split(' ')[1];

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch (error) {
    throw new AppError('Not authorized, token is invalid or expired', 401);
  }

  // Load the user from the database so the role is always trustworthy
  const user = await userRepository.findById(decoded.userId);
  if (!user) {
    throw new AppError('Not authorized, user no longer exists', 401);
  }

  req.user = sanitizeUser(user);
  next();
});

module.exports = { protect };