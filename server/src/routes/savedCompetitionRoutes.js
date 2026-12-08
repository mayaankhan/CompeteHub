const express = require('express');
const controller = require('../controllers/savedCompetitionController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const { idParamRules } = require('../validations/competitionValidation');
const { competitionIdBodyRules } = require('../validations/studentValidation');

const router = express.Router();

router.use(protect, authorizeRoles('Student'));

router.post('/', competitionIdBodyRules, validate, controller.saveCompetition);
router.get('/', controller.listSavedCompetitions);
router.delete('/:id', idParamRules, validate, controller.removeSavedCompetition);

module.exports = router;