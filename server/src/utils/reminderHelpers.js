// Pure helpers for SNS email subscriptions (no AWS code, so they are easy to test).

// SNS delivers a message only to subscriptions whose filter matches
// the message attribute "studentId". Each student gets only their own reminders.
const buildFilterPolicy = (studentId) => ({ studentId: [studentId] });

// Email subscriptions of one address (SNS keeps the address as typed)
const findEmailSubscriptions = (subscriptions, email) => {
  const wanted = String(email || '').trim().toLowerCase();
  return subscriptions.filter(
    (subscription) =>
      subscription.Protocol === 'email' &&
      String(subscription.Endpoint || '').toLowerCase() === wanted
  );
};

// A subscription is "PendingConfirmation" until the person clicks the link in the email
const summarizeSubscriptions = (subscriptions) => {
  const subscribed = subscriptions.some((s) => String(s.SubscriptionArn).startsWith('arn:'));
  const pending = subscriptions.some((s) => s.SubscriptionArn === 'PendingConfirmation');

  return { subscribed, pendingConfirmation: !subscribed && pending };
};

module.exports = { buildFilterPolicy, findEmailSubscriptions, summarizeSubscriptions };