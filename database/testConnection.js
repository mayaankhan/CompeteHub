const { DescribeTableCommand } = require('@aws-sdk/client-dynamodb');
const { client } = require('./config/dynamoDB');

const tables = [
    process.env.USERS_TABLE,
    process.env.COMPETITIONS_TABLE,
    process.env.SAVED_COMPETITIONS_TABLE,
    process.env.REGISTRATIONS_TABLE,
    process.env.ACHIEVEMENTS_TABLE
];

async function testConnection() {
    console.log('\nConnecting to AWS DynamoDB...\n');

    let successful = 0;
    let failed = 0;

    for (const tableName of tables) {

        if (!tableName) {
            console.log('FAILED: A table name is missing from .env');
            failed++;
            continue;
        }

        try {
            const response = await client.send(
                new DescribeTableCommand({
                    TableName: tableName
                })
            );

            console.log(
                `SUCCESS: ${tableName} - ${response.Table.TableStatus}`
            );

            successful++;

        } catch (error) {
            console.log(`FAILED: ${tableName}`);
            console.log(`Reason: ${error.name} - ${error.message}`);
            failed++;
        }
    }

    console.log('\n========== TEST SUMMARY ==========');
    console.log(`Successful: ${successful}`);
    console.log(`Failed: ${failed}`);
    console.log('==================================\n');

    if (failed > 0) {
        process.exitCode = 1;
    }

    await client.destroy();
}

testConnection().catch(error => {
    console.error('Connection test error:', error);
    client.destroy();
    process.exitCode = 1;
});
