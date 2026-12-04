function buildUpdateExpression(updates, excludedFields = []) {
    const entries = Object.entries(updates).filter(
        ([key, value]) =>
            value !== undefined && !excludedFields.includes(key)
    );

    if (entries.length === 0) {
        throw new Error('No valid fields provided for update.');
    }

    const ExpressionAttributeNames = {};
    const ExpressionAttributeValues = {};

    const updateParts = entries.map(([key, value], index) => {
        const name = `#field${index}`;
        const val = `:value${index}`;

        ExpressionAttributeNames[name] = key;
        ExpressionAttributeValues[val] = value;

        return `${name} = ${val}`;
    });

    return {
        UpdateExpression: `SET ${updateParts.join(', ')}`,
        ExpressionAttributeNames,
        ExpressionAttributeValues
    };
}

module.exports = {
    buildUpdateExpression
};
