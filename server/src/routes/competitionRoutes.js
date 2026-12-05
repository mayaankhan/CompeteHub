
const express = require('express');
const controller = require('../controllers/competitionController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  idParamRules,
  createCompetitionRules,
  updateCompetitionRules,
  listCompetitionsRules,
  statusQueryRules,
} = require('../validations/competitionValidation');

const router = express.Router();

// Public
router.get('/', listCompetitionsRules, validate, controller.listCompetitions);

// IMPORTANT: this must stay ABOVE '/:id', or "my-submissions" would be read as an id
router.get(
  '/my-submissions',
  protect,
  authorizeRoles('Organizer'),
  statusQueryRules,
  validate,
  controller.getMySubmissions
);

router.get('/:id', idParamRules, validate, controller.getCompetition);

// Organizer
router.post(
  '/',
  protect,
  authorizeRoles('Organizer'),
  createCompetitionRules,
  validate,
  controller.createCompetition
);

// Organizer (own) or Admin: ownership rules are enforced in the service
router.put(
  '/:id',
  protect,
  authorizeRoles('Organizer', 'Admin'),
  idParamRules,
  updateCompetitionRules,
  validate,
  controller.updateCompetition
);

router.delete(
  '/:id',
  protect,
  authorizeRoles('Organizer', 'Admin'),
  idParamRules,
  validate,
  controller.deleteCompetition
);

module.exports = router;
