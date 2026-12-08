// DynamoDB-backed user repository (adapter around Member 3's database module).
//
// Path check: server/src/repositories -> ../../../ = repo root -> database/...
const {
  createUser: createDynamoUser,
  getUserByEmail,
  getUserById,
  updateUser: updateDynamoUser,
} = require('../../../database/operations/users');

// The EmailIndex lookup is case-sensitive, so we always normalize emails.
const normalizeEmail = (email) => String(email).trim().toLowerCase();

const createUser = async (userData) => {
  return createDynamoUser({
    ...userData,
    email: normalizeEmail(userData.email),
  });
};

const findByEmail = async (email) => {
  return getUserByEmail(normalizeEmail(email));
};

const findById = async (userId) => {
  return getUserById(userId);
};

// Returns the full updated user (including passwordHash: always sanitize it!)
const updateUser = async (userId, updates) => {
  return updateDynamoUser(userId, updates);
};

module.exports = { createUser, findByEmail, findById, updateUser };