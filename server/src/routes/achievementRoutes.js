
const express = require('express');
const controller = require('../controllers/achievementController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const uploadCertificate = require('../middleware/uploadMiddleware');
const { idParamRules } = require('../validations/competitionValidation');
const {
  createAchievementRules,
  updateAchievementRules,
  downloadQueryRules,
} = require('../validations/achievementValidation');

const router = express.Router();

// Students only. Everything below needs a valid token.
router.use(protect, authorizeRoles('Student'));

router.post('/', createAchievementRules, validate, controller.createAchievement);
router.get('/', controller.listAchievements);
router.get('/:id', idParamRules, validate, controller.getAchievement);
router.put('/:id', idParamRules, updateAchievementRules, validate, controller.updateAchievement);
router.delete('/:id', idParamRules, validate, controller.deleteAchievement);

// Order matters: check the id and ownership first, THEN accept the file
router.post(
  '/:id/certificate',
  idParamRules,
  validate,
  controller.checkAchievementExists,
  uploadCertificate,
  controller.uploadCertificate
);

router.get(
  '/:id/certificate',
  idParamRules,
  downloadQueryRules,
  validate,
  controller.getCertificate
);

module.exports = router;
