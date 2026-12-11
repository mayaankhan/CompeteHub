// Deadline reminder subscriptions through Amazon SNS.
// The backend only manages subscriptions. The daily Lambda publishes the reminders.
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { getClientConfig } = require('../config/aws');
const {
  buildFilterPolicy,
  findEmailSubscriptions,
  summarizeSubscriptions,
} = require('../utils/reminderHelpers');

let cache = null;

const loadSns = () => {
  if (!env.snsTopicArn) {
    throw new AppError('Email reminders are not available right now', 503);
  }
  if (cache) return cache;

  let sdk;
  try {
    sdk = require('@aws-sdk/client-sns');
  } catch (error) {
    throw new Error('Run "npm install @aws-sdk/client-sns" inside the server folder.');
  }

  cache = { sdk, client: new sdk.SNSClient(getClientConfig()) };
  return cache;
};

const tagSnsError = (error) => {
  if (error && !error.isOperational) {
    error.awsService = 'sns';
  }
  return error;
};

const listAllSubscriptions = async () => {
  const { sdk, client } = loadSns();
  const all = [];
  let token;

  try {
    do {
      const page = await client.send(
        new sdk.ListSubscriptionsByTopicCommand({ TopicArn: env.snsTopicArn, NextToken: token })
      );
      all.push(...(page.Subscriptions || []));
      token = page.NextToken;
    } while (token);
  } catch (error) {
    throw tagSnsError(error);
  }

  return all;
};

const getReminderStatus = async (email) =>
  summarizeSubscriptions(findEmailSubscriptions(await listAllSubscriptions(), email));

// AWS emails a confirmation link. Reminders start only after the student clicks it.
const subscribeToReminders = async (email, studentId) => {
  const { sdk, client } = loadSns();

  try {
    await client.send(
      new sdk.SubscribeCommand({
        TopicArn: env.snsTopicArn,
        Protocol: 'email',
        Endpoint: email,
        Attributes: {
          FilterPolicy: JSON.stringify(buildFilterPolicy(studentId)),
          FilterPolicyScope: 'MessageAttributes',
        },
      })
    );
  } catch (error) {
    throw tagSnsError(error);
  }
};

// Pending (unconfirmed) subscriptions cannot be removed; AWS expires them after 3 days.
const unsubscribeFromReminders = async (email) => {
  const { sdk, client } = loadSns();
  const confirmed = findEmailSubscriptions(await listAllSubscriptions(), email).filter((s) =>
    String(s.SubscriptionArn).startsWith('arn:')
  );

  try {
    await Promise.all(
      confirmed.map((s) =>
        client.send(new sdk.UnsubscribeCommand({ SubscriptionArn: s.SubscriptionArn }))
      )
    );
  } catch (error) {
    throw tagSnsError(error);
  }

  return confirmed.length;
};

module.exports = { getReminderStatus, subscribeToReminders, unsubscribeFromReminders };