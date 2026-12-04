const { randomUUID } = require('crypto');

const {
    PutCommand,
    GetCommand,
    QueryCommand,
    UpdateCommand,
    DeleteCommand
} = require('@aws-sdk/lib-dynamodb');

const { dynamoDB } = require('../config/dynamoDB');
const { buildUpdateExpression } = require('./helpers');

const TABLE_NAME = process.env.COMPETITIONS_TABLE;

const VALID_STATUSES = ['Pending', 'Approved', 'Rejected'];

// CREATE COMPETITION
// Every new organizer submission starts as Pending.
async function createCompetition(competitionData) {
    const competition = {
        ...competitionData,
        competitionId: competitionData.competitionId || randomUUID(),
        status: 'Pending',
        createdAt: new Date().toISOString()
    };

    // Prevent duplicate primary keys.
    await dynamoDB.send(
        new PutCommand({
            TableName: TABLE_NAME,
            Item: competition,
            ConditionExpression: 'attribute_not_exists(competitionId)'
        })
    );

    return competition;
}

// GET COMPETITION BY ID
async function getCompetitionById(competitionId) {
    const result = await dynamoDB.send(
        new GetCommand({
            TableName: TABLE_NAME,
            Key: { competitionId }
        })
    );

    return result.Item || null;
}

// GET COMPETITIONS BY STATUS
// Uses StatusDeadlineIndex GSI.
async function getCompetitionsByStatus(
    status,
    options = {}
) {
    if (!VALID_STATUSES.includes(status)) {
        throw new Error('Invalid competition status.');
    }

    const params = {
        TableName: TABLE_NAME,
        IndexName: 'StatusDeadlineIndex',
        KeyConditionExpression: '#status = :status',
        ExpressionAttributeNames: {
            '#status': 'status'
        },
        ExpressionAttributeValues: {
            ':status': status
        },
        ScanIndexForward: true
    };

    // Optional deadline filter using the GSI sort key.
    if (options.deadlineBefore) {
        params.KeyConditionExpression +=
            ' AND registrationDeadline <= :deadline';

        params.ExpressionAttributeValues[':deadline'] =
            options.deadlineBefore;
    }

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

// GET APPROVED COMPETITIONS
// This is the list students should discover.
async function getApprovedCompetitions(options = {}) {
    return getCompetitionsByStatus('Approved', options);
}

// GET PENDING COMPETITIONS
// Admins can review these submissions.
async function getPendingCompetitions(options = {}) {
    return getCompetitionsByStatus('Pending', options);
}

// GET COMPETITIONS BY ORGANIZER
// Uses OrganizerIndex GSI.
async function getCompetitionsByOrganizer(
    organizerId,
    options = {}
) {
    const params = {
        TableName: TABLE_NAME,
        IndexName: 'OrganizerIndex',
        KeyConditionExpression: '#organizerId = :organizerId',
        ExpressionAttributeNames: {
            '#organizerId': 'organizerId'
        },
        ExpressionAttributeValues: {
            ':organizerId': organizerId
        },
        ScanIndexForward: false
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

// UPDATE COMPETITION DETAILS
// Approval status must be changed through reviewCompetition().
async function updateCompetition(competitionId, updates) {
    const updateParams = buildUpdateExpression(
        updates,
        [
            'competitionId',
            'createdAt',
            'status',
            'organizerId'
        ]
    );

    const result = await dynamoDB.send(
        new UpdateCommand({
            TableName: TABLE_NAME,
            Key: { competitionId },
            ...updateParams,
            ConditionExpression: 'attribute_exists(competitionId)',
            ReturnValues: 'ALL_NEW'
        })
    );

    return result.Attributes;
}

// ADMIN APPROVAL / REJECTION
// Only Pending competitions can be reviewed.
async function reviewCompetition(
    competitionId,
    decision,
    rejectionReason,
    reviewedBy
) {
    if (!['Approved', 'Rejected'].includes(decision)) {
        throw new Error(
            'Decision must be Approved or Rejected.'
        );
    }

    if (
        decision === 'Rejected' &&
        (!rejectionReason || !rejectionReason.trim())
    ) {
        throw new Error(
            'A rejection reason is required.'
        );
    }

    const expressionNames = {
        '#status': 'status',
        '#reviewedAt': 'reviewedAt'
    };

    const expressionValues = {
        ':status': decision,
        ':reviewedAt': new Date().toISOString(),
        ':pending': 'Pending'
    };

    let updateExpression =
        'SET #status = :status, #reviewedAt = :reviewedAt';

    if (reviewedBy) {
        expressionNames['#reviewedBy'] = 'reviewedBy';
        expressionValues[':reviewedBy'] = reviewedBy;

        updateExpression += ', #reviewedBy = :reviewedBy';
    }

    if (decision === 'Rejected') {
        expressionNames['#rejectionReason'] = 'rejectionReason';
        expressionValues[':rejectionReason'] = rejectionReason.trim();

        updateExpression +=
            ', #rejectionReason = :rejectionReason';
    } else {
        updateExpression += ' REMOVE #rejectionReason';
        expressionNames['#rejectionReason'] = 'rejectionReason';
    }

    const result = await dynamoDB.send(
        new UpdateCommand({
            TableName: TABLE_NAME,
            Key: { competitionId },
            UpdateExpression: updateExpression,
            ExpressionAttributeNames: expressionNames,
            ExpressionAttributeValues: expressionValues,
            ConditionExpression:
                'attribute_exists(competitionId) AND #status = :pending',
            ReturnValues: 'ALL_NEW'
        })
    );

    return result.Attributes;
}

// DELETE COMPETITION
async function deleteCompetition(competitionId) {
    await dynamoDB.send(
        new DeleteCommand({
            TableName: TABLE_NAME,
            Key: { competitionId },
            ConditionExpression: 'attribute_exists(competitionId)'
        })
    );

    return {
        message: 'Competition deleted successfully.'
    };
}

module.exports = {
    createCompetition,
    getCompetitionById,
    getCompetitionsByStatus,
    getApprovedCompetitions,
    getPendingCompetitions,
    getCompetitionsByOrganizer,
    updateCompetition,
    reviewCompetition,
    deleteCompetition
};
