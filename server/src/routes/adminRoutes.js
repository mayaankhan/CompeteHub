
const express = require('express');
const controller = require('../controllers/competitionController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  idParamRules,
  statusQueryRules,
  rejectCompetitionRules,
} = require('../validations/competitionValidation');

const router = express.Router();

// Every route in this file is Admin-only
router.use(protect, authorizeRoles('Admin'));

router.get('/competitions/pending', statusQueryRules, validate, controller.getPendingCompetitions);
router.get('/competitions', statusQueryRules, validate, controller.getAllCompetitionsForAdmin);

router.patch('/competitions/:id/approve', idParamRules, validate, controller.approveCompetition);
router.patch(
  '/competitions/:id/reject',
  idParamRules,
  rejectCompetitionRules,
  validate,
  controller.rejectCompetition
);

module.exports = router;
