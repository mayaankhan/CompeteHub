const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');
const { fromLoginCredentials } = require('@aws-sdk/credential-providers');
const path = require('path');

// Load environment variables
require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

// AWS configuration
const region = process.env.AWS_REGION || 'ap-southeast-2';

// Connect using the authenticated AWS CLI profile
const client = new DynamoDBClient({
    region,
    credentials: fromLoginCredentials({
        profile: 'competehub-db',
        clientConfig: {
            region
        }
    })
});

// Create DynamoDB Document Client
const dynamoDB = DynamoDBDocumentClient.from(client, {
    marshallOptions: {
        removeUndefinedValues: true
    }
});

// Export clients
module.exports = {
    dynamoDB,
    client
};
