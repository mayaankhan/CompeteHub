
 // DynamoDB-backed user repository.
 // This file is a thin adapter: it keeps the same function names the
 // authentication controller already uses (createUser, findByEmail, findById)
 // and delegates the real work to Member 3's database module.
 //
 // Path check: server/src/repositories -> ../../../ = repo root -> database/...
 const {
   createUser: createDynamoUser,
   getUserByEmail,
   getUserById,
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

 module.exports = { createUser, findByEmail, findById };
