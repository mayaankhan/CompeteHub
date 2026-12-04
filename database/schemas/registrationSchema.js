const { z } = require('zod');

// REGISTRATION STATUS
const registrationStatusSchema = z.enum([
    'Registered',
    'Completed',
    'Cancelled'
]);

// CREATE REGISTRATION SCHEMA
const createRegistrationSchema = z.object({
    studentId: z.string()
        .min(1, 'Student ID is required'),

    competitionId: z.string()
        .min(1, 'Competition ID is required'),

    status: registrationStatusSchema.default('Registered'),

    registeredAt: z.string()
        .datetime()
        .optional(),

    completedAt: z.string()
        .datetime()
        .optional()
}).strict().superRefine((data, ctx) => {

    if (
        data.status === 'Completed' &&
        !data.completedAt
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['completedAt'],
            message: 'Completion date is required for completed registrations'
        });
    }

    if (
        data.status !== 'Completed' &&
        data.completedAt
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['completedAt'],
            message: 'Completion date is only allowed for completed registrations'
        });
    }
});

// UPDATE REGISTRATION SCHEMA
const updateRegistrationSchema = z.object({
    status: registrationStatusSchema.optional(),

    completedAt: z.string()
        .datetime()
        .optional()
}).strict().refine(
    data => Object.keys(data).length > 0,
    'At least one field must be provided for update'
).superRefine((data, ctx) => {

    if (
        data.status === 'Completed' &&
        !data.completedAt
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['completedAt'],
            message: 'Completion date is required when marking a registration as completed'
        });
    }

    if (
        data.status &&
        data.status !== 'Completed' &&
        data.completedAt
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['completedAt'],
            message: 'Completion date cannot be provided unless status is Completed'
        });
    }
});

// EXPORT SCHEMAS
module.exports = {
    registrationStatusSchema,
    createRegistrationSchema,
    updateRegistrationSchema
};
