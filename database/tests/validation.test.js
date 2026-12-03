const {
    createUserSchema,
    updateUserSchema
} = require('../schemas/userSchema');

const {
    createCompetitionSchema,
    updateCompetitionSchema
} = require('../schemas/competitionSchema');

const {
    createSavedCompetitionSchema
} = require('../schemas/savedCompetitionSchema');

const {
    createRegistrationSchema,
    updateRegistrationSchema
} = require('../schemas/registrationSchema');

const {
    createAchievementSchema,
    updateAchievementSchema
} = require('../schemas/achievementSchema');

// TEST COUNTERS
let passed = 0;
let failed = 0;

// REUSABLE TEST FUNCTION
function runTest(testName, schema, testData, expectedResult) {
    const result = schema.safeParse(testData);

    if (result.success === expectedResult) {
        console.log(`PASS: ${testName}`);
        passed++;
    } else {
        console.log(`FAIL: ${testName}`);

        if (!result.success) {
            console.log(result.error.issues);
        }

        failed++;
    }
}

// SAMPLE USER DATA
const validUser = {
    fullName: 'Muhammad Ayaan Khan',
    email: 'AYAAN@GMAIL.COM',
    passwordHash: '$2b$10$examplehashedpassword',
    role: 'Student',
    skills: ['JavaScript', 'React'],
    interests: ['Web Development', 'Cloud Computing']
};

// SAMPLE COMPETITION DATA
const validCompetition = {
    title: 'National Programming Competition',
    description: 'A programming competition for university students.',
    category: 'Programming',
    requiredSkills: ['JavaScript', 'Python'],
    eligibility: 'Open to university students.',
    registrationDeadline: '2027-01-10T18:00:00.000Z',
    startDate: '2027-01-15T09:00:00.000Z',
    endDate: '2027-01-16T18:00:00.000Z',
    mode: 'Online',
    organizerId: 'organizer-123'
};

// SAMPLE SAVED COMPETITION DATA
const validSavedCompetition = {
    studentId: 'student-123',
    competitionId: 'competition-123',
    savedAt: '2026-12-03T10:00:00.000Z'
};

// SAMPLE REGISTRATION DATA
const validRegistration = {
    studentId: 'student-123',
    competitionId: 'competition-123',
    status: 'Registered',
    registeredAt: '2026-12-03T10:00:00.000Z'
};

// SAMPLE ACHIEVEMENT DATA
const validAchievement = {
    studentId: 'student-123',
    competitionName: 'National Programming Competition',
    competitionDate: '2026-11-20T09:00:00.000Z',
    result: 'First Place',
    description: 'Won first place in the programming competition.',
    certificateKey: 'certificates/student-123/certificate.pdf'
};


// ========================================
// 1. USER SCHEMA TESTS
// ========================================

console.log('\n--- USER SCHEMA TESTS ---');

runTest(
    'Valid user',
    createUserSchema,
    validUser,
    true
);

runTest(
    'Invalid user email',
    createUserSchema,
    { ...validUser, email: 'invalid-email' },
    false
);

runTest(
    'Missing user full name',
    createUserSchema,
    { ...validUser, fullName: '' },
    false
);

runTest(
    'Invalid user role',
    createUserSchema,
    { ...validUser, role: 'SuperAdmin' },
    false
);

runTest(
    'Valid user update',
    updateUserSchema,
    { fullName: 'Updated Student Name' },
    true
);

runTest(
    'Empty user update',
    updateUserSchema,
    {},
    false
);


// ========================================
// 2. COMPETITION SCHEMA TESTS
// ========================================

console.log('\n--- COMPETITION SCHEMA TESTS ---');

runTest(
    'Valid competition',
    createCompetitionSchema,
    validCompetition,
    true
);

runTest(
    'Invalid competition title',
    createCompetitionSchema,
    { ...validCompetition, title: 'AB' },
    false
);

runTest(
    'Invalid competition date order',
    createCompetitionSchema,
    {
        ...validCompetition,
        endDate: '2027-01-14T09:00:00.000Z'
    },
    false
);

runTest(
    'Invalid competition mode',
    createCompetitionSchema,
    { ...validCompetition, mode: 'Virtual' },
    false
);

runTest(
    'Organizer cannot submit approval status',
    createCompetitionSchema,
    { ...validCompetition, status: 'Approved' },
    false
);

runTest(
    'Valid competition update',
    updateCompetitionSchema,
    { title: 'Updated Competition Title' },
    true
);

runTest(
    'Empty competition update',
    updateCompetitionSchema,
    {},
    false
);


// ========================================
// 3. SAVED COMPETITION SCHEMA TESTS
// ========================================

console.log('\n--- SAVED COMPETITION SCHEMA TESTS ---');

runTest(
    'Valid saved competition',
    createSavedCompetitionSchema,
    validSavedCompetition,
    true
);

runTest(
    'Missing student ID',
    createSavedCompetitionSchema,
    { competitionId: 'competition-123' },
    false
);

runTest(
    'Missing competition ID',
    createSavedCompetitionSchema,
    { studentId: 'student-123' },
    false
);


// ========================================
// 4. REGISTRATION SCHEMA TESTS
// ========================================

console.log('\n--- REGISTRATION SCHEMA TESTS ---');

runTest(
    'Valid registration',
    createRegistrationSchema,
    validRegistration,
    true
);

runTest(
    'Invalid registration status',
    createRegistrationSchema,
    { ...validRegistration, status: 'Waiting' },
    false
);

runTest(
    'Completed registration without completion date',
    createRegistrationSchema,
    { ...validRegistration, status: 'Completed' },
    false
);

runTest(
    'Valid completed registration',
    createRegistrationSchema,
    {
        ...validRegistration,
        status: 'Completed',
        completedAt: '2027-01-16T18:00:00.000Z'
    },
    true
);

runTest(
    'Valid registration update',
    updateRegistrationSchema,
    { status: 'Cancelled' },
    true
);

runTest(
    'Empty registration update',
    updateRegistrationSchema,
    {},
    false
);


// ========================================
// 5. ACHIEVEMENT SCHEMA TESTS
// ========================================

console.log('\n--- ACHIEVEMENT SCHEMA TESTS ---');

runTest(
    'Valid achievement',
    createAchievementSchema,
    validAchievement,
    true
);

runTest(
    'Missing competition name',
    createAchievementSchema,
    { ...validAchievement, competitionName: '' },
    false
);

runTest(
    'Invalid achievement date',
    createAchievementSchema,
    { ...validAchievement, competitionDate: 'not-a-date' },
    false
);

runTest(
    'Valid achievement update',
    updateAchievementSchema,
    { result: 'Runner Up' },
    true
);

runTest(
    'Empty achievement update',
    updateAchievementSchema,
    {},
    false
);


// ========================================
// FINAL TEST SUMMARY
// ========================================

console.log('\n================================');
console.log('       VALIDATION SUMMARY       ');
console.log('================================');

console.log(`Total Passed: ${passed}`);
console.log(`Total Failed: ${failed}`);
console.log(`Total Tests:  ${passed + failed}`);

if (failed === 0) {
    console.log('\nSUCCESS: All validation tests passed!');
} else {
    console.log('\nWARNING: Some validation tests failed.');
    process.exitCode = 1;
}
