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

const TABLE_NAME = process.env.ACHIEVEMENTS_TABLE;

// CREATE ACHIEVEMENT
async function createAchievement(achievementData) {
    const achievement = {
        ...achievementData,
        achievementId: achievementData.achievementId || randomUUID(),
        createdAt: new Date().toISOString()
    };

    await dynamoDB.send(
        new PutCommand({
            TableName: TABLE_NAME,
            Item: achievement,
            ConditionExpression:
                'attribute_not_exists(studentId) AND attribute_not_exists(achievementId)'
        })
    );

    return achievement;
}

// GET ACHIEVEMENT BY ID
async function getAchievementById(studentId, achievementId) {
    const result = await dynamoDB.send(
        new GetCommand({
            TableName: TABLE_NAME,
            Key: {
                studentId,
                achievementId
            }
        })
    );

    return result.Item || null;
}

// GET ALL ACHIEVEMENTS OF A STUDENT
async function getAchievementsByStudent(studentId, options = {}) {
    const params = {
        TableName: TABLE_NAME,
        KeyConditionExpression: '#studentId = :studentId',
        ExpressionAttributeNames: {
            '#studentId': 'studentId'
        },
        ExpressionAttributeValues: {
            ':studentId': studentId
        },
        ScanIndexForward: false
    };

    if (options.limit) {
        params.Limit = options.limit;
    }

    if (options.lastEvaluatedKey) {
        params.ExclusiveStartKey = options.lastEvaluatedKey;
    }

    const result = await dynamoDB.send(new QueryCommand(params));

    return {
        items: result.Items || [],
        lastEvaluatedKey: result.LastEvaluatedKey || null
    };
}

// UPDATE ACHIEVEMENT
async function updateAchievement(studentId, achievementId, updates) {
    const updateParams = buildUpdateExpression(
        updates,
        ['studentId', 'achievementId', 'createdAt']
    );

    const result = await dynamoDB.send(
        new UpdateCommand({
            TableName: TABLE_NAME,
            Key: {
                studentId,
                achievementId
            },
            ...updateParams,
            ConditionExpression:
                'attribute_exists(studentId) AND attribute_exists(achievementId)',
            ReturnValues: 'ALL_NEW'
        })
    );

    return result.Attributes;
}

// DELETE ACHIEVEMENT
async function deleteAchievement(studentId, achievementId) {
    await dynamoDB.send(
        new DeleteCommand({
            TableName: TABLE_NAME,
            Key: {
                studentId,
                achievementId
            },
            ConditionExpression:
                'attribute_exists(studentId) AND attribute_exists(achievementId)'
        })
    );

    return {
        message: 'Achievement deleted successfully.'
    };
}

module.exports = {
    createAchievement,
    getAchievementById,
    getAchievementsByStudent,
    updateAchievement,
    deleteAchievement
};
