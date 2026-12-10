const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, QueryCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');
const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');
const { buildReminders, formatReminderMessage, parseReminderDays } = require('./reminders');

const DAY_MS = 86400000;
const dynamo = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const sns = new SNSClient({});

const queryAll = async (params) => {
  const items = [];
  let lastKey;
  do {
    const result = await dynamo.send(new QueryCommand({ ...params, ExclusiveStartKey: lastKey }));
    items.push(...(result.Items || []));
    lastKey = result.LastEvaluatedKey;
  } while (lastKey);
  return items;
};

const scanAll = async (params) => {
  const items = [];
  let lastKey;
  do {
    const result = await dynamo.send(new ScanCommand({ ...params, ExclusiveStartKey: lastKey }));
    items.push(...(result.Items || []));
    lastKey = result.LastEvaluatedKey;
  } while (lastKey);
  return items;
};

// Approved competitions whose deadline is inside the window (StatusDeadlineIndex)
const getCompetitionsClosingBetween = (table, from, to) =>
  queryAll({
    TableName: table,
    IndexName: 'StatusDeadlineIndex',
    KeyConditionExpression: '#status = :status AND registrationDeadline BETWEEN :from AND :to',
    ExpressionAttributeNames: { '#status': 'status' },
    ExpressionAttributeValues: { ':status': 'Approved', ':from': from, ':to': to },
  });

// Students registered for one competition (CompetitionIndex), status Registered only
const getRegisteredStudents = (table, competitionId) =>
  queryAll({
    TableName: table,
    IndexName: 'CompetitionIndex',
    KeyConditionExpression: 'competitionId = :id',
    FilterExpression: '#status = :registered',
    ExpressionAttributeNames: { '#status': 'status' },
    ExpressionAttributeValues: { ':id': competitionId, ':registered': 'Registered' },
  });

// The saved table has no index by competition, so we scan it with a filter.
// Fine for a project this size. (A GSI on competitionId would be the next improvement.)
const getSavedBy = async (table, competitionIds) => {
  const results = [];

  for (let i = 0; i < competitionIds.length; i += 50) {
    const chunk = competitionIds.slice(i, i + 50);
    const values = {};
    chunk.forEach((id, index) => {
      values[`:c${index}`] = id;
    });

    results.push(
      ...(await scanAll({
        TableName: table,
        FilterExpression: `competitionId IN (${Object.keys(values).join(', ')})`,
        ExpressionAttributeValues: values,
      }))
    );
  }

  return results;
};

// Test events:  {"dryRun": true}  -> prints the emails, sends nothing
//               {"reminderDays": [1,2,3,4,5,6,7,8,9,10]}  -> wider window for testing
exports.handler = async (event = {}) => {
  const competitionsTable = process.env.COMPETITIONS_TABLE;
  const registrationsTable = process.env.REGISTRATIONS_TABLE;
  const savedTable = process.env.SAVED_COMPETITIONS_TABLE;
  const topicArn = process.env.SNS_TOPIC_ARN;
  const timeZone = process.env.TIME_ZONE || 'Asia/Karachi';

  const now = event.now ? Date.parse(event.now) : Date.now();
  if (Number.isNaN(now)) throw new Error('Invalid "now" in the event');

  const reminderDays = parseReminderDays(event.reminderDays ?? process.env.REMINDER_DAYS);
  const dryRun = event.dryRun === true;
  const windowEnd = now + Math.max(...reminderDays) * DAY_MS;

  const competitions = await getCompetitionsClosingBetween(
    competitionsTable,
    new Date(now).toISOString(),
    new Date(windowEnd).toISOString()
  );

  const summary = { dryRun, reminderDays, competitionsInWindow: competitions.length, students: 0, published: 0, failed: 0 };

  if (competitions.length > 0) {
    const ids = competitions.map((c) => c.competitionId);

    const registrations = (
      await Promise.all(ids.map((id) => getRegisteredStudents(registrationsTable, id)))
    ).flat();
    const saved = await getSavedBy(savedTable, ids);

    const reminders = buildReminders({ competitions, registrations, saved, now, reminderDays });
    summary.students = reminders.length;

    for (const reminder of reminders) {
      const { subject, message } = formatReminderMessage(reminder, timeZone);

      if (dryRun) {
        console.log(JSON.stringify({ dryRun: true, studentId: reminder.studentId, subject, message }));
        continue;
      }

      try {
        // Only the subscription with a matching studentId filter receives this
        await sns.send(
          new PublishCommand({
            TopicArn: topicArn,
            Subject: subject,
            Message: message,
            MessageAttributes: {
              studentId: { DataType: 'String', StringValue: reminder.studentId },
            },
          })
        );
        summary.published += 1;
      } catch (error) {
        summary.failed += 1;
        console.error(JSON.stringify({ error: error.name, studentId: reminder.studentId }));
      }
    }
  }

  console.log(JSON.stringify({ summary }));

  // Make CloudWatch's error alarm fire if anything failed
  if (summary.failed > 0) throw new Error(`${summary.failed} reminder(s) could not be published`);

  return summary;
};