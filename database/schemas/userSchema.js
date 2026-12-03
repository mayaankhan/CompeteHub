const { z } = require('zod');

// USER CREATION SCHEMA
const createUserSchema = z.object({
    userId: z.string().uuid().optional(),

    fullName: z.string()
        .trim()
        .min(2, 'Full name must contain at least 2 characters'),

    email: z.string()
        .trim()
        .email('Please provide a valid email address')
        .transform(value => value.toLowerCase()),

    passwordHash: z.string()
        .min(1, 'Password hash is required'),

    role: z.enum(['Student', 'Organizer', 'Admin'])
        .default('Student'),

    skills: z.array(z.string().trim()).default([]),

    interests: z.array(z.string().trim()).default([]),

    createdAt: z.string().datetime().optional()
});

// USER UPDATE SCHEMA
const updateUserSchema = z.object({
    fullName: z.string().trim().min(2).optional(),

    email: z.string()
        .trim()
        .email()
        .transform(value => value.toLowerCase())
        .optional(),

    passwordHash: z.string().min(1).optional(),

    role: z.enum(['Student', 'Organizer', 'Admin']).optional(),

    skills: z.array(z.string().trim()).optional(),

    interests: z.array(z.string().trim()).optional()
}).strict().refine(
    data => Object.keys(data).length > 0,
    'At least one field must be provided for update'
);

module.exports = {
    createUserSchema,
    updateUserSchema
};
