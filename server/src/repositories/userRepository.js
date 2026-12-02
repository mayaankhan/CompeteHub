// TEMPORARY in-memory store for Stage 2.
// In Stage 3 we replace the inside of these functions with DynamoDB calls
// (table: CompeteHub-Users, index: EmailIndex). The function names stay the same.

const users = []; // lost when the server restarts

const createUser = async (user) => {
  users.push(user);
  return user;
};

const findByEmail = async (email) => {
  return users.find((u) => u.email === email) || null;
};

const findById = async (userId) => {
  return users.find((u) => u.userId === userId) || null;
};

module.exports = { createUser, findByEmail, findById };