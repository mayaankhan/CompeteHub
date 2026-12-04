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

const TABLE_NAME = process.env.USERS_TABLE;

// CREATE USER
async function createUser(userData) {
    const user = {
        ...userData,
        userId: userData.userId || randomUUID(),
        createdAt: userData.createdAt || new Date().toISOString()
    };

    await dynamoDB.send(
        new PutCommand({
            TableName: TABLE_NAME,
            Item: user,
            ConditionExpression: 'attribute_not_exists(userId)'
        })
    );

    return user;
}

// GET USER BY ID
async function getUserById(userId) {
    const result = await dynamoDB.send(
        new GetCommand({
            TableName: TABLE_NAME,
            Key: { userId }
        })
    );

    return result.Item || null;
}

// GET USER BY EMAIL
async function getUserByEmail(email) {
    const result = await dynamoDB.send(
        new QueryCommand({
            TableName: TABLE_NAME,
            IndexName: 'EmailIndex',
            KeyConditionExpression: '#email = :email',
            ExpressionAttributeNames: {
                '#email': 'email'
            },
            ExpressionAttributeValues: {
                ':email': email
            }
        })
    );

    return result.Items?.[0] || null;
}

// UPDATE USER
async function updateUser(userId, updates) {
    const updateParams = buildUpdateExpression(
        updates,
        ['userId', 'createdAt']
    );

    const result = await dynamoDB.send(
        new UpdateCommand({
            TableName: TABLE_NAME,
            Key: { userId },
            ...updateParams,
            ConditionExpression: 'attribute_exists(userId)',
            ReturnValues: 'ALL_NEW'
        })
    );

    return result.Attributes;
}

// DELETE USER
async function deleteUser(userId) {
    await dynamoDB.send(
        new DeleteCommand({
            TableName: TABLE_NAME,
            Key: { userId },
            ConditionExpression: 'attribute_exists(userId)'
        })
    );

    return { message: 'User deleted successfully.' };
}

module.exports = {
    createUser,
    getUserById,
    getUserByEmail,
    updateUser,
    deleteUser
};
