// Removes the password hash before sending a user to the frontend
const sanitizeUser = (user) => {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

module.exports = sanitizeUser;