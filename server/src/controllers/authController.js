const crypto = require('crypto');
const bcrypt = require('bcrypt');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const generateToken = require('../utils/generateToken');
const sanitizeUser = require('../utils/sanitizeUser');
const { sendSuccess } = require('../utils/responseHandler');
const userRepository = require('../repositories/userRepository');

const SALT_ROUNDS = 10;

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, role = 'Student', skills = [], interests = [] } = req.body;

  const existingUser = await userRepository.findByEmail(email);
  if (existingUser) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const isStudent = role === 'Student';

  const newUser = await userRepository.createUser({
    userId: crypto.randomUUID(),
    fullName,
    email,
    passwordHash,
    role,
    skills: isStudent ? skills : [],
    interests: isStudent ? interests : [],
    createdAt: new Date().toISOString(),
  });

  const token = generateToken(newUser.userId);

  sendSuccess(res, 201, 'User registered successfully', {
    user: sanitizeUser(newUser),
    token,
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await userRepository.findByEmail(email);

  // Same message for "no such email" and "wrong password"
  const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !passwordMatches) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateToken(user.userId);

  sendSuccess(res, 200, 'Login successful', {
    user: sanitizeUser(user),
    token,
  });
});

// GET /api/auth/me   (protected)
const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, 200, 'User retrieved successfully', { user: req.user });
});

module.exports = { register, login, getMe };