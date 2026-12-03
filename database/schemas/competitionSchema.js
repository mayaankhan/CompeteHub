const { z } = require('zod');

// COMPETITION STATUS
const competitionStatusSchema = z.enum([
    'Pending',
    'Approved',
    'Rejected'
]);

// CREATE COMPETITION SCHEMA
const createCompetitionSchema = z.object({
    competitionId: z.string().uuid().optional(),

    title: z.string()
        .trim()
        .min(3, 'Title must contain at least 3 characters'),

    description: z.string()
        .trim()
        .min(10, 'Description must contain at least 10 characters'),

    category: z.string()
        .trim()
        .min(2, 'Category is required'),

    requiredSkills: z.array(
        z.string().trim().min(1)
    ).default([]),

    eligibility: z.string()
        .trim()
        .min(3, 'Eligibility information is required'),

    registrationDeadline: z.string().datetime(),

    startDate: z.string().datetime(),

    endDate: z.string().datetime(),

    mode: z.enum([
        'Online',
        'Onsite',
        'Hybrid'
    ]),

    location: z.string().trim().optional(),

    registrationUrl: z.string()
        .url('Please provide a valid registration URL')
        .optional(),

    organizerId: z.string().min(1, 'Organizer ID is required'),

}).strict().superRefine((data, ctx) => {

    // Registration deadline must be before or on the event start date.
    if (
        new Date(data.registrationDeadline) >
        new Date(data.startDate)
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['registrationDeadline'],
            message: 'Registration deadline cannot be after the event start date'
        });
    }

    // Event end date cannot be before its start date.
    if (
        new Date(data.endDate) <
        new Date(data.startDate)
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['endDate'],
            message: 'Event end date cannot be before its start date'
        });
    }

    // Onsite and Hybrid events require a location.
    if (
        ['Onsite', 'Hybrid'].includes(data.mode) &&
        !data.location?.trim()
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['location'],
            message: 'Location is required for Onsite and Hybrid competitions'
        });
    }
});

// UPDATE COMPETITION SCHEMA
const updateCompetitionSchema = z.object({
    title: z.string().trim().min(3).optional(),

    description: z.string().trim().min(10).optional(),

    category: z.string().trim().min(2).optional(),

    requiredSkills: z.array(
        z.string().trim().min(1)
    ).optional(),

    eligibility: z.string().trim().min(3).optional(),

    registrationDeadline: z.string().datetime().optional(),

    startDate: z.string().datetime().optional(),

    endDate: z.string().datetime().optional(),

    mode: z.enum([
        'Online',
        'Onsite',
        'Hybrid'
    ]).optional(),

    location: z.string().trim().optional(),

    registrationUrl: z.string().url().optional()
}).strict().refine(
    data => Object.keys(data).length > 0,
    'At least one field must be provided for update'
);

// EXPORT SCHEMAS
module.exports = {
    competitionStatusSchema,
    createCompetitionSchema,
    updateCompetitionSchema
};
