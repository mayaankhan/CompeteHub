// Consolidated, non-destructive demo seed script for CompeteHub.
// Uses Member 3's shared database/operations modules directly (no new DB client).
// Dry-run by default; pass --apply to write missing demo records to DynamoDB.
// NEVER overwrites or deletes existing users or records.
const bcrypt = require('bcrypt');
const userOps = require('../../database/operations/users');
const competitionOps = require('../../database/operations/competitions');
const savedOps = require('../../database/operations/savedCompetitions');
const registrationOps = require('../../database/operations/registrations');
const achievementOps = require('../../database/operations/achievements');

const SALT_ROUNDS = 10;

// Relative future/past ISO timestamps so deadlines stay realistic whenever seeded
const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const DEMO_USERS = [
  {
    userId: 'demo-student-0001',
    fullName: 'Ayesha Khan',
    email: 'student@demo.com',
    plainPassword: 'Student123',
    role: 'Student',
    skills: ['Python', 'React', 'Machine Learning', 'AWS'],
    interests: ['Artificial Intelligence', 'Hackathons', 'Web Development'],
  },
  {
    userId: 'demo-organizer-0001',
    fullName: 'Code Society NED',
    email: 'organizer@demo.com',
    plainPassword: 'Organizer123',
    role: 'Organizer',
    skills: [],
    interests: [],
  },
  {
    userId: 'demo-admin-0001',
    fullName: 'Platform Admin',
    email: 'admin@demo.com',
    plainPassword: 'Admin123',
    role: 'Admin',
    skills: [],
    interests: [],
  },
];

const buildDemoCompetitions = (organizerId) => [
  {
    competitionId: 'demo-comp-ai-hack',
    title: 'Campus AI Hackathon 2027',
    description: 'Build practical AI solutions for campus sustainability and student productivity.',
    category: 'Artificial Intelligence',
    requiredSkills: ['Python', 'Machine Learning'],
    eligibility: 'Open to all university students.',
    registrationDeadline: daysFromNow(4),
    startDate: daysFromNow(10),
    endDate: daysFromNow(12),
    mode: 'Hybrid',
    location: 'Bahria University Karachi',
    registrationUrl: 'https://example.com/campus-ai-hackathon',
    organizerId,
    desiredStatus: 'Approved',
  },
  {
    competitionId: 'demo-comp-cloud-hack',
    title: 'Cloud Builders Hackathon',
    description: 'Design serverless and cloud-native applications on AWS.',
    category: 'Hackathons',
    requiredSkills: ['AWS', 'Node.js', 'React'],
    eligibility: 'Open to undergraduate students.',
    registrationDeadline: daysFromNow(18),
    startDate: daysFromNow(25),
    endDate: daysFromNow(27),
    mode: 'Online',
    registrationUrl: 'https://example.com/cloud-builders',
    organizerId,
    desiredStatus: 'Approved',
  },
  {
    competitionId: 'demo-comp-past-prog',
    title: 'National Programming Sprint',
    description: 'Timed algorithmic problem-solving competition for university teams.',
    category: 'Programming',
    requiredSkills: ['Python', 'Algorithms'],
    eligibility: 'Open to undergraduate students.',
    registrationDeadline: daysFromNow(-20),
    startDate: daysFromNow(-14),
    endDate: daysFromNow(-13),
    mode: 'Online',
    registrationUrl: 'https://example.com/prog-sprint',
    organizerId,
    desiredStatus: 'Approved',
  },
  {
    competitionId: 'demo-comp-pending-cyber',
    title: 'Cyber Defense CTF 2027',
    description: 'Capture-the-flag cybersecurity competition covering web and network security.',
    category: 'Cybersecurity',
    requiredSkills: ['Linux', 'Networking'],
    eligibility: 'Open to all CS/IT students.',
    registrationDeadline: daysFromNow(30),
    startDate: daysFromNow(38),
    endDate: daysFromNow(39),
    mode: 'Onsite',
    location: 'Islamabad, Pakistan',
    registrationUrl: 'https://example.com/cyber-ctf',
    organizerId,
    desiredStatus: 'Pending',
  },
  {
    competitionId: 'demo-comp-rejected-design',
    title: 'Draft Design Jam',
    description: 'UI/UX sprint awaiting finalized venue details and judging criteria.',
    category: 'Design',
    requiredSkills: ['Figma', 'UI/UX'],
    eligibility: 'University students.',
    registrationDeadline: daysFromNow(22),
    startDate: daysFromNow(28),
    endDate: daysFromNow(29),
    mode: 'Online',
    registrationUrl: 'https://example.com/design-jam',
    organizerId,
    desiredStatus: 'Rejected',
    rejectionReason: 'Please include detailed judging criteria and prize/schedule breakdown.',
  },
];

async function seedDemo() {
  console.log('\nStarting non-destructive CompeteHub demo seed...\n');

  const userIdsByRole = {};

  for (const userSpec of DEMO_USERS) {
    const existingByEmail = await userOps.getUserByEmail(userSpec.email);
    const existingById = existingByEmail ? existingByEmail : await userOps.getUserById(userSpec.userId);

    if (existingById) {
      console.log(`SKIPPED user (already exists): ${existingById.email} [${existingById.role}]`);
      userIdsByRole[userSpec.role] = existingById.userId;
      continue;
    }

    const passwordHash = await bcrypt.hash(userSpec.plainPassword, SALT_ROUNDS);
    const created = await userOps.createUser({
      userId: userSpec.userId,
      fullName: userSpec.fullName,
      email: userSpec.email,
      passwordHash,
      role: userSpec.role,
      skills: userSpec.skills,
      interests: userSpec.interests,
      createdAt: new Date().toISOString(),
    });
    userIdsByRole[userSpec.role] = created.userId;
    console.log(`CREATED user: ${created.email} [${created.role}]`);
  }

  const studentId = userIdsByRole.Student;
  const organizerId = userIdsByRole.Organizer;
  const adminId = userIdsByRole.Admin;

  const competitions = buildDemoCompetitions(organizerId);
  for (const compSpec of competitions) {
    const { desiredStatus, rejectionReason, ...compData } = compSpec;
    let comp = await competitionOps.getCompetitionById(compData.competitionId);

    if (!comp) {
      comp = await competitionOps.createCompetition(compData);
      console.log(`CREATED competition: ${comp.title}`);
    } else {
      console.log(`EXISTS competition: ${comp.title} [${comp.status}]`);
    }

    if (comp.status === 'Pending' && desiredStatus !== 'Pending') {
      await competitionOps.reviewCompetition(
        comp.competitionId,
        desiredStatus,
        desiredStatus === 'Rejected' ? rejectionReason : undefined,
        adminId
      );
      console.log(`REVIEWED competition: ${comp.title} -> ${desiredStatus}`);
    }
  }

  // Saved competition for demo student (Approved only)
  const savedTarget = 'demo-comp-cloud-hack';
  if (await savedOps.isCompetitionSaved(studentId, savedTarget)) {
    console.log('SKIPPED saved competition: already saved');
  } else {
    await savedOps.saveCompetition(studentId, savedTarget);
    console.log(`CREATED saved competition: ${savedTarget}`);
  }

  // Active registration (upcoming deadline)
  const activeReg = await registrationOps.getRegistration(studentId, 'demo-comp-ai-hack');
  if (!activeReg) {
    await registrationOps.createRegistration(studentId, 'demo-comp-ai-hack');
    console.log('CREATED registration: demo-comp-ai-hack (Registered)');
  } else {
    console.log(`EXISTS registration: demo-comp-ai-hack [${activeReg.status}]`);
  }

  // Completed registration (past competition)
  const pastReg = await registrationOps.getRegistration(studentId, 'demo-comp-past-prog');
  if (!pastReg) {
    await registrationOps.createRegistration(studentId, 'demo-comp-past-prog');
    await registrationOps.updateRegistrationStatus(studentId, 'demo-comp-past-prog', 'Completed');
    console.log('CREATED registration: demo-comp-past-prog (Completed)');
  } else {
    console.log(`EXISTS registration: demo-comp-past-prog [${pastReg.status}]`);
  }

  // Demo achievement
  const existingAchievement = await achievementOps.getAchievementById(studentId, 'demo-ach-0001');
  if (!existingAchievement) {
    await achievementOps.createAchievement({
      studentId,
      achievementId: 'demo-ach-0001',
      competitionName: 'National Programming Sprint',
      competitionDate: daysFromNow(-13),
      result: '2nd Place',
      description: 'Solved 5/6 algorithmic challenges in the finals.',
    });
    console.log('CREATED achievement: demo-ach-0001');
  } else {
    console.log('SKIPPED achievement: demo-ach-0001 already exists');
  }

  console.log('\nDemo seed completed cleanly.');
}

if (!process.argv.includes('--apply')) {
  console.log('DRY RUN: No DynamoDB records were modified.');
  console.log('Demo accounts (skipped if email already exists):');
  DEMO_USERS.forEach((u) => console.log(`  - ${u.role}: ${u.email} / ${u.plainPassword}`));
  console.log('Demo competitions:', buildDemoCompetitions('demo-organizer-0001').length);
  console.log('\nRun with --apply to write missing demo records:');
  console.log('  node server/scripts/seedDemo.js --apply');
} else {
  seedDemo().catch((error) => {
    console.error('Demo seed failed:', error);
    process.exitCode = 1;
  });
}
