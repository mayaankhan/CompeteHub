const express = require('express');
const controller = require('../controllers/registrationController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const { idParamRules } = require('../validations/competitionValidation');
const {
  competitionIdBodyRules,
  updateRegistrationRules,
  registrationListRules,
} = require('../validations/studentValidation');

const router = express.Router();

router.use(protect, authorizeRoles('Student'));

router.post('/', competitionIdBodyRules, validate, controller.createRegistration);
router.get('/', registrationListRules, validate, controller.listRegistrations);
router.patch('/:id', idParamRules, updateRegistrationRules, validate, controller.updateRegistration);

module.exports = router;