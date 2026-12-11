const {
    PutCommand,
    QueryCommand,
    GetCommand,
    DeleteCommand
} = require('@aws-sdk/lib-dynamodb');

const { dynamoDB } = require('../config/dynamoDB');

const TABLE_NAME = process.env.SAVED_COMPETITIONS_TABLE;

// SAVE COMPETITION
async function saveCompetition(studentId, competitionId) {
    const savedItem = {
        studentId,
        competitionId,
        savedAt: new Date().toISOString()
    };

    await dynamoDB.send(
        new PutCommand({
            TableName: TABLE_NAME,
            Item: savedItem,
            ConditionExpression:
                'attribute_not_exists(studentId) AND attribute_not_exists(competitionId)'
        })
    );

    return savedItem;
}

// GET ALL SAVED COMPETITIONS OF A STUDENT
async function getSavedCompetitions(studentId) {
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

// CHECK WHETHER A COMPETITION IS SAVED
async function isCompetitionSaved(studentId, competitionId) {
    const result = await dynamoDB.send(
        new GetCommand({
            TableName: TABLE_NAME,
            Key: {
                studentId,
                competitionId
            }
        })
    );

    return !!result.Item;
}

// REMOVE SAVED COMPETITION
async function removeSavedCompetition(studentId, competitionId) {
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
        message: 'Saved competition removed successfully.'
    };
}

module.exports = {
    saveCompetition,
    getSavedCompetitions,
    isCompetitionSaved,
    removeSavedCompetition
};
