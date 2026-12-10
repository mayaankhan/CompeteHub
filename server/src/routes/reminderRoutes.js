const express = require('express');
const controller = require('../controllers/reminderController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('Student'));

router.post('/subscribe', controller.subscribe);
router.get('/status', controller.getStatus);
router.delete('/subscribe', controller.unsubscribe);

module.exports = router;