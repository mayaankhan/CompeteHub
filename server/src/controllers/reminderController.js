const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseHandler');
const emailService = require('../services/emailService');

// The student's own email and id always come from the verified token.

// POST /api/reminders/subscribe
const subscribe = asyncHandler(async (req, res) => {
  const { email, userId } = req.user;

  const current = await emailService.getReminderStatus(email);
  if (current.subscribed) {
    return sendSuccess(res, 200, 'You are already subscribed to deadline reminders', current);
  }

  await emailService.subscribeToReminders(email, userId);

  sendSuccess(
    res,
    200,
    'Confirmation email sent. Click the link in it to start receiving reminders',
    { subscribed: false, pendingConfirmation: true }
  );
});

// GET /api/reminders/status
const getStatus = asyncHandler(async (req, res) => {
  const status = await emailService.getReminderStatus(req.user.email);
  sendSuccess(res, 200, 'Reminder status retrieved successfully', status);
});

// DELETE /api/reminders/subscribe
const unsubscribe = asyncHandler(async (req, res) => {
  const removed = await emailService.unsubscribeFromReminders(req.user.email);
  sendSuccess(
    res,
    200,
    removed > 0 ? 'You will no longer receive deadline reminders' : 'You were not subscribed',
    { subscribed: false }
  );
});

module.exports = { subscribe, getStatus, unsubscribe };