const { z } = require('zod');

// CREATE ACHIEVEMENT SCHEMA
const createAchievementSchema = z.object({
    studentId: z.string()
        .min(1, 'Student ID is required'),

    achievementId: z.string()
        .uuid()
        .optional(),

    competitionName: z.string()
        .trim()
        .min(2, 'Competition name must contain at least 2 characters'),

    competitionDate: z.string()
        .datetime(),

    result: z.string()
        .trim()
        .min(1, 'Achievement result is required'),

    description: z.string()
        .trim()
        .optional(),

    certificateKey: z.string()
        .trim()
        .min(1)
        .optional(),

    createdAt: z.string()
        .datetime()
        .optional()
}).strict();

// UPDATE ACHIEVEMENT SCHEMA
const updateAchievementSchema = z.object({
    competitionName: z.string()
        .trim()
        .min(2)
        .optional(),

    competitionDate: z.string()
        .datetime()
        .optional(),

    result: z.string()
        .trim()
        .min(1)
        .optional(),

    description: z.string()
        .trim()
        .optional(),

    certificateKey: z.string()
        .trim()
        .min(1)
        .optional()
}).strict().refine(
    data => Object.keys(data).length > 0,
    'At least one field must be provided for update'
);

// EXPORT SCHEMAS
module.exports = {
    createAchievementSchema,
    updateAchievementSchema
};
