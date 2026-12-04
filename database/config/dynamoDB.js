const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');
const { fromLoginCredentials } = require('@aws-sdk/credential-providers');
const path = require('path');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const region = process.env.AWS_REGION || 'ap-southeast-2';

// Use the developer's own AWS CLI login profile when provided.
// If AWS_PROFILE is not set, use the SDK's default credential chain.
// This supports IAM roles when deployed on AWS EC2.
const credentials = process.env.AWS_PROFILE
    ? fromLoginCredentials({
        profile: process.env.AWS_PROFILE,
        clientConfig: { region }
    })
    : undefined;

const client = new DynamoDBClient({
    region,
    ...(credentials ? { credentials } : {})
});

const dynamoDB = DynamoDBDocumentClient.from(client, {
    marshallOptions: {
        removeUndefinedValues: true
    }
});

module.exports = { dynamoDB, client };
