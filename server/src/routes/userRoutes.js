const express = require('express');
const { getProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { updateProfileRules } = require('../validations/userValidation');

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfileRules, validate, updateProfile);

// GET /api/users (admin user listing) is not built: Member 3's users module
// has no "list users" operation. It is optional in the project plan.

module.exports = router;