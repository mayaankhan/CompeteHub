const jwt = require('jsonwebtoken');
const env = require('../config/env');

// We only store the userId inside the token, NOT the role.
// The role is always read from the user record.
const generateToken = (userId) => {
  return jwt.sign({ userId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

module.exports = generateToken;