const {
    PutCommand,
    GetCommand,
    QueryCommand,
    UpdateCommand,
    DeleteCommand
} = require('@aws-sdk/lib-dynamodb');

const { dynamoDB } = require('../config/dynamoDB');

const TABLE_NAME = process.env.REGISTRATIONS_TABLE;

const VALID_STATUSES = [
    'Registered',
    'Completed',
    'Cancelled'
];

// CREATE STUDENT REGISTRATION
async function createRegistration(studentId, competitionId) {
    const registration = {
        studentId,
        competitionId,
        status: 'Registered',
        registeredAt: new Date().toISOString()
    };

    await dynamoDB.send(
        new PutCommand({
            TableName: TABLE_NAME,
            Item: registration,
            ConditionExpression:
                'attribute_not_exists(studentId) AND attribute_not_exists(competitionId)'
        })
    );

    return registration;
}

// GET REGISTRATION BY STUDENT AND COMPETITION
async function getRegistration(studentId, competitionId) {
    const result = await dynamoDB.send(
        new GetCommand({
            TableName: TABLE_NAME,
            Key: {
                studentId,
                competitionId
            }
        })
    );

    return result.Item || null;
}

// GET ALL REGISTRATIONS OF A STUDENT
async function getRegistrationsByStudent(studentId) {
    const items = [];
    let lastEvaluatedKey;

    do {
        const params = {
            TableName: TABLE_NAME,
            KeyConditionExpression: 'studentId = :studentId',
            ExpressionAttributeValues: {
                ':studentId': studentId
            }
        };

        if (lastEvaluatedKey) {
            params.ExclusiveStartKey = lastEvaluatedKey;
        }

        const result = await dynamoDB.send(new QueryCommand(params));
        if (result.Items?.length) {
            items.push(...result.Items);
        }
        lastEvaluatedKey = result.LastEvaluatedKey;
    } while (lastEvaluatedKey);

    return items;
}

// GET ALL STUDENTS REGISTERED FOR A COMPETITION
// Uses CompetitionIndex GSI.
async function getRegistrationsByCompetition(competitionId, options = {}) {
    const params = {
        TableName: TABLE_NAME,
        IndexName: 'CompetitionIndex',
        KeyConditionExpression: 'competitionId = :competitionId',
        ExpressionAttributeValues: {
            ':competitionId': competitionId
        },
        ScanIndexForward: true
    };

    if (options.limit) {
        params.Limit = options.limit;
    }

    if (options.lastEvaluatedKey) {
        params.ExclusiveStartKey = options.lastEvaluatedKey;
    }

    const result = await dynamoDB.send(
        new QueryCommand(params)
    );

    return {
        items: result.Items || [],
        lastEvaluatedKey: result.LastEvaluatedKey || null
    };
}

// UPDATE REGISTRATION STATUS
async function updateRegistrationStatus(
    studentId,
    competitionId,
    status
) {
    if (!VALID_STATUSES.includes(status)) {
        throw new Error('Invalid registration status.');
    }

    const currentTime = new Date().toISOString();

    let updateExpression =
        'SET #status = :status, updatedAt = :updatedAt';

    const expressionAttributeNames = {
        '#status': 'status'
    };

    const expressionAttributeValues = {
        ':status': status,
        ':updatedAt': currentTime
    };

    if (status === 'Completed') {
        updateExpression += ', completedAt = :completedAt';
        expressionAttributeValues[':completedAt'] = currentTime;
    }

    if (status === 'Cancelled') {
        updateExpression += ', cancelledAt = :cancelledAt';
        expressionAttributeValues[':cancelledAt'] = currentTime;
    }

    const result = await dynamoDB.send(
        new UpdateCommand({
            TableName: TABLE_NAME,
            Key: {
                studentId,
                competitionId
            },
            UpdateExpression: updateExpression,
            ExpressionAttributeNames: expressionAttributeNames,
            ExpressionAttributeValues: expressionAttributeValues,
            ConditionExpression:
                'attribute_exists(studentId) AND attribute_exists(competitionId)',
            ReturnValues: 'ALL_NEW'
        })
    );

    return result.Attributes;
}

// DELETE REGISTRATION
async function deleteRegistration(studentId, competitionId) {
    await dynamoDB.send(
        new DeleteCommand({
            TableName: TABLE_NAME,
            Key: {
                studentId,
                competitionId
            },
            ConditionExpression:
                'attribute_exists(studentId) AND attribute_exists(competitionId)'
        })
    );

    return {
        message: 'Registration deleted successfully.'
    };
}

module.exports = {
    createRegistration,
    getRegistration,
    getRegistrationsByStudent,
    getRegistrationsByCompetition,
    updateRegistrationStatus,
    deleteRegistration
};
