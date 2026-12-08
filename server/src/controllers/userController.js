const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const sanitizeUser = require('../utils/sanitizeUser');
const { sendSuccess } = require('../utils/responseHandler');
const userRepository = require('../repositories/userRepository');

// Remove duplicates, ignoring upper/lower case ("React" and "react" are the same)
const uniqueIgnoreCase = (items) => {
  const seen = new Set();
  return items.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// GET /api/users/profile
const getProfile = asyncHandler(async (req, res) => {
  sendSuccess(res, 200, 'Profile retrieved successfully', { user: req.user });
});

// PUT /api/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, skills, interests } = req.body;
  const updates = {};

  if (fullName !== undefined) updates.fullName = fullName;

  if (skills !== undefined || interests !== undefined) {
    if (req.user.role !== 'Student') {
      throw new AppError('Only students have skills and interests', 400);
    }
    if (skills !== undefined) updates.skills = uniqueIgnoreCase(skills);
    if (interests !== undefined) updates.interests = uniqueIgnoreCase(interests);
  }

  // The user id always comes from the verified token
  const updatedUser = await userRepository.updateUser(req.user.userId, updates);

  sendSuccess(res, 200, 'Profile updated successfully', { user: sanitizeUser(updatedUser) });
});

module.exports = { getProfile, updateProfile };