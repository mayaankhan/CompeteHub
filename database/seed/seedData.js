const {
    createUser,
    getUserById,
    getUserByEmail
} = require('../operations/users');

const {
    createCompetition,
    getCompetitionById,
    reviewCompetition
} = require('../operations/competitions');

const {
    saveCompetition,
    isCompetitionSaved
} = require('../operations/savedCompetitions');

const {
    createRegistration,
    getRegistration,
    updateRegistrationStatus
} = require('../operations/registrations');

const {
    createAchievement,
    getAchievementById
} = require('../operations/achievements');

// IMPORT VALIDATION SCHEMAS
const {
    createUserSchema
} = require('../schemas/userSchema');

const {
    createCompetitionSchema
} = require('../schemas/competitionSchema');

const {
    createSavedCompetitionSchema
} = require('../schemas/savedCompetitionSchema');

const {
    createRegistrationSchema
} = require('../schemas/registrationSchema');

const {
    createAchievementSchema
} = require('../schemas/achievementSchema');


// ========================================
// 1. SAMPLE USER DATA
// ========================================

const users = [
    {
        userId: '11111111-1111-4111-8111-111111111111',
        fullName: 'Ayaan Khan',
        email: 'ayaan.student@example.com',
        passwordHash: 'SEED_ONLY_NOT_A_REAL_PASSWORD_HASH',
        role: 'Student',
        skills: ['JavaScript', 'React', 'Node.js'],
        interests: ['Web Development', 'Cloud Computing']
    },
    {
        userId: '22222222-2222-4222-8222-222222222222',
        fullName: 'Sara Ahmed',
        email: 'sara.student@example.com',
        passwordHash: 'SEED_ONLY_NOT_A_REAL_PASSWORD_HASH',
        role: 'Student',
        skills: ['Python', 'Machine Learning', 'SQL'],
        interests: ['Artificial Intelligence', 'Data Science']
    },
    {
        userId: '33333333-3333-4333-8333-333333333333',
        fullName: 'Ali Raza',
        email: 'ali.organizer@example.com',
        passwordHash: 'SEED_ONLY_NOT_A_REAL_PASSWORD_HASH',
        role: 'Organizer',
        skills: ['Event Management'],
        interests: ['Technology Competitions']
    },
    {
        userId: '44444444-4444-4444-8444-444444444444',
        fullName: 'Admin User',
        email: 'admin@example.com',
        passwordHash: 'SEED_ONLY_NOT_A_REAL_PASSWORD_HASH',
        role: 'Admin',
        skills: [],
        interests: []
    }
];


// ========================================
// 2. SAMPLE COMPETITION DATA
// ========================================

const competitions = [
    {
        competitionId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        title: 'National Programming Challenge',
        description: 'A national programming competition for university students.',
        category: 'Programming',
        requiredSkills: ['JavaScript', 'Python', 'Problem Solving'],
        eligibility: 'Open to university students.',
        registrationDeadline: '2026-11-10T18:00:00.000Z',
        startDate: '2026-11-15T09:00:00.000Z',
        endDate: '2026-11-16T18:00:00.000Z',
        mode: 'Online',
        registrationUrl: 'https://example.com/programming-challenge',
        organizerId: '33333333-3333-4333-8333-333333333333',
        desiredStatus: 'Approved'
    },
    {
        competitionId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        title: 'Cloud Innovation Hackathon',
        description: 'Build innovative cloud solutions to solve real-world problems.',
        category: 'Hackathons',
        requiredSkills: ['AWS', 'Node.js', 'React'],
        eligibility: 'Open to undergraduate students.',
        registrationDeadline: '2027-01-10T18:00:00.000Z',
        startDate: '2027-01-15T09:00:00.000Z',
        endDate: '2027-01-16T18:00:00.000Z',
        mode: 'Hybrid',
        location: 'Karachi, Pakistan',
        registrationUrl: 'https://example.com/cloud-hackathon',
        organizerId: '33333333-3333-4333-8333-333333333333',
        desiredStatus: 'Approved'
    },
    {
        competitionId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
        title: 'Artificial Intelligence Challenge',
        description: 'A university-level challenge focused on artificial intelligence.',
        category: 'Artificial Intelligence',
        requiredSkills: ['Python', 'Machine Learning'],
        eligibility: 'Open to university students with an interest in AI.',
        registrationDeadline: '2027-02-05T18:00:00.000Z',
        startDate: '2027-02-10T09:00:00.000Z',
        endDate: '2027-02-11T18:00:00.000Z',
        mode: 'Online',
        registrationUrl: 'https://example.com/ai-challenge',
        organizerId: '33333333-3333-4333-8333-333333333333',
        desiredStatus: 'Pending'
    },
    {
        competitionId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
        title: 'University Robotics Competition',
        description: 'A robotics competition involving design and automation.',
        category: 'Robotics',
        requiredSkills: ['Robotics', 'C++', 'Electronics'],
        eligibility: 'Open to university engineering students.',
        registrationDeadline: '2027-03-05T18:00:00.000Z',
        startDate: '2027-03-10T09:00:00.000Z',
        endDate: '2027-03-11T18:00:00.000Z',
        mode: 'Onsite',
        location: 'Lahore, Pakistan',
        registrationUrl: 'https://example.com/robotics',
        organizerId: '33333333-3333-4333-8333-333333333333',
        desiredStatus: 'Rejected'
    }
];


// ========================================
// 3. SAVED COMPETITION DATA
// ========================================

const savedCompetitions = [
    {
        studentId: '11111111-1111-4111-8111-111111111111',
        competitionId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        savedAt: '2026-12-03T10:00:00.000Z'
    },
    {
        studentId: '11111111-1111-4111-8111-111111111111',
        competitionId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
        savedAt: '2026-12-03T10:15:00.000Z'
    },
    {
        studentId: '22222222-2222-4222-8222-222222222222',
        competitionId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        savedAt: '2026-12-03T10:30:00.000Z'
    }
];


// ========================================
// 4. REGISTRATION DATA
// ========================================

const registrations = [
    {
        studentId: '11111111-1111-4111-8111-111111111111',
        competitionId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        status: 'Completed',
        registeredAt: '2026-11-01T10:00:00.000Z',
        completedAt: '2026-11-16T18:00:00.000Z'
    },
    {
        studentId: '11111111-1111-4111-8111-111111111111',
        competitionId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        status: 'Registered',
        registeredAt: '2026-12-03T11:00:00.000Z'
    },
    {
        studentId: '22222222-2222-4222-8222-222222222222',
        competitionId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        status: 'Registered',
        registeredAt: '2026-12-03T11:30:00.000Z'
    }
];


// ========================================
// 5. ACHIEVEMENT DATA
// ========================================

const achievements = [
    {
        studentId: '11111111-1111-4111-8111-111111111111',
        achievementId: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
        competitionName: 'National Programming Challenge',
        competitionDate: '2026-11-15T09:00:00.000Z',
        result: 'First Place',
        description: 'Won first place in the national programming competition.'
    }
];


// ========================================
// SEED EXECUTION
// ========================================

async function seedDatabase() {

    console.log('\nStarting CompeteHub seed process...\n');

    // CREATE USERS
    console.log('--- SEEDING USERS ---');

    for (const userData of users) {

        const validatedUser = createUserSchema.parse(userData);

        const existingUser =
            (await getUserById(validatedUser.userId)) ||
            (await getUserByEmail(validatedUser.email));

        if (existingUser) {
            console.log(`SKIPPED: User ${validatedUser.email} already exists.`);
            continue;
        }

        await createUser(validatedUser);

        console.log(`CREATED: User ${validatedUser.email}`);
    }


    // CREATE COMPETITIONS
    console.log('\n--- SEEDING COMPETITIONS ---');

    for (const competitionData of competitions) {

        const {
            desiredStatus,
            ...data
        } = competitionData;

        const validatedCompetition = createCompetitionSchema.parse(data);

        let competition = await getCompetitionById(
            validatedCompetition.competitionId
        );

        if (!competition) {

            competition = await createCompetition(validatedCompetition);

            console.log(`CREATED: ${competition.title}`);
        } else {

            console.log(`EXISTS: ${competition.title}`);
        }

        // New competitions always start as Pending.
        // Review them only when the desired status is different.
        if (
            competition.status === 'Pending' &&
            desiredStatus !== 'Pending'
        ) {
            await reviewCompetition(
                competition.competitionId,
                desiredStatus,
                desiredStatus === 'Rejected'
                    ? 'The submission does not meet the competition requirements.'
                    : undefined,
                '44444444-4444-4444-8444-444444444444'
            );

            console.log(`REVIEWED: ${competition.title} -> ${desiredStatus}`);
        }
    }


    // SAVE COMPETITIONS
    console.log('\n--- SEEDING SAVED COMPETITIONS ---');

    for (const savedData of savedCompetitions) {

        const validatedSaved = createSavedCompetitionSchema.parse(savedData);

        const alreadySaved = await isCompetitionSaved(
            validatedSaved.studentId,
            validatedSaved.competitionId
        );

        if (alreadySaved) {
            console.log('SKIPPED: Competition already saved.');
            continue;
        }

        await saveCompetition(
            validatedSaved.studentId,
            validatedSaved.competitionId
        );

        console.log('CREATED: Saved competition record.');
    }


    // CREATE REGISTRATIONS
    console.log('\n--- SEEDING REGISTRATIONS ---');

    for (const registrationData of registrations) {

        const validatedRegistration =
            createRegistrationSchema.parse(registrationData);

        let registration = await getRegistration(
            validatedRegistration.studentId,
            validatedRegistration.competitionId
        );

        if (!registration) {

            registration = await createRegistration(
                validatedRegistration.studentId,
                validatedRegistration.competitionId
            );

            console.log('CREATED: Registration record.');
        } else {

            console.log('EXISTS: Registration record.');
        }

        // Mark the past competition as completed.
        if (
            validatedRegistration.status === 'Completed' &&
            registration.status !== 'Completed'
        ) {
            await updateRegistrationStatus(
                validatedRegistration.studentId,
                validatedRegistration.competitionId,
                'Completed'
            );

            console.log('UPDATED: Registration marked Completed.');
        }
    }


    // CREATE ACHIEVEMENTS
    console.log('\n--- SEEDING ACHIEVEMENTS ---');

    for (const achievementData of achievements) {

        const validatedAchievement =
            createAchievementSchema.parse(achievementData);

        const existingAchievement = await getAchievementById(
            validatedAchievement.studentId,
            validatedAchievement.achievementId
        );

        if (existingAchievement) {
            console.log('SKIPPED: Achievement already exists.');
            continue;
        }

        await createAchievement(validatedAchievement);

        console.log(`CREATED: Achievement for ${validatedAchievement.studentId}`);
    }


    console.log('\n================================');
    console.log('COMPETHUB SEED PROCESS COMPLETED');
    console.log('================================');
}


// ========================================
// SAFE EXECUTION CONTROL
// ========================================

// Without --apply, the script does not write to DynamoDB.
if (!process.argv.includes('--apply')) {

    console.log('DRY RUN: No DynamoDB records were created.');
    console.log('Sample users:', users.length);
    console.log('Sample competitions:', competitions.length);
    console.log('Saved competitions:', savedCompetitions.length);
    console.log('Registrations:', registrations.length);
    console.log('Achievements:', achievements.length);

    console.log('\nReview the seed data before applying it.');
    console.log('To write records to DynamoDB, use:');
    console.log('node seed/seedData.js --apply');

} else {

    seedDatabase().catch(error => {
        console.error('\nSEED PROCESS FAILED:');
        console.error(error);
        process.exitCode = 1;
    });

}
