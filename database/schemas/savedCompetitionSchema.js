const { z } = require('zod');

// CREATE SAVED COMPETITION SCHEMA
const createSavedCompetitionSchema = z.object({
    studentId: z.string()
        .min(1, 'Student ID is required'),

    competitionId: z.string()
        .min(1, 'Competition ID is required'),

    savedAt: z.string()
        .datetime()
        .optional()
}).strict();

// EXPORT SCHEMA
module.exports = {
    createSavedCompetitionSchema
};
