const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-for-integration-suite';
process.env.STORAGE_DRIVER = 'local';

const generateToken = require('../src/utils/generateToken');
const userRepository = require('../src/repositories/userRepository');
const competitionRepository = require('../src/repositories/competitionRepository');
const savedCompetitionRepository = require('../src/repositories/savedCompetitionRepository');
const registrationRepository = require('../src/repositories/registrationRepository');
const achievementRepository = require('../src/repositories/achievementRepository');
const emailService = require('../src/services/emailService');
const errorHandler = require('../src/middleware/errorMiddleware');
const app = require('../src/app');
const { invokeApp, buildMultipartFile } = require('./httpHelper');

const futureIso = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
const pastIso = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

test('API security, privacy, workflows, S3 local storage & error classification', async (t) => {
  const uploadDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'competehub-uploads-'));
  const prevUploadDir = process.env.UPLOAD_DIR;
  process.env.UPLOAD_DIR = uploadDir;

  const users = new Map([
    [
      'stu-1',
      {
        userId: 'stu-1',
        fullName: 'Student One',
        email: 's1@example.com',
        passwordHash: 'hash',
        role: 'Student',
        skills: ['Python', 'AWS'],
        interests: ['Artificial Intelligence'],
        createdAt: pastIso(30),
      },
    ],
    [
      'stu-2',
      {
        userId: 'stu-2',
        fullName: 'Student Two',
        email: 's2@example.com',
        passwordHash: 'hash',
        role: 'Student',
        skills: ['React'],
        interests: ['Hackathons'],
        createdAt: pastIso(30),
      },
    ],
    [
      'org-1',
      {
        userId: 'org-1',
        fullName: 'Organizer One',
        email: 'o1@example.com',
        passwordHash: 'hash',
        role: 'Organizer',
        skills: [],
        interests: [],
        createdAt: pastIso(30),
      },
    ],
    [
      'org-2',
      {
        userId: 'org-2',
        fullName: 'Organizer Two',
        email: 'o2@example.com',
        passwordHash: 'hash',
        role: 'Organizer',
        skills: [],
        interests: [],
        createdAt: pastIso(30),
      },
    ],
    [
      'adm-1',
      {
        userId: 'adm-1',
        fullName: 'Admin One',
        email: 'a1@example.com',
        passwordHash: 'hash',
        role: 'Admin',
        skills: [],
        interests: [],
        createdAt: pastIso(30),
      },
    ],
  ]);

  const competitions = new Map([
    [
      'comp-approved',
      {
        competitionId: 'comp-approved',
        title: 'AI Innovation Cup',
        description: 'Build applied AI solutions for campus.',
        category: 'Artificial Intelligence',
        requiredSkills: ['Python', 'AWS'],
        eligibility: 'Open to all students',
        registrationDeadline: futureIso(5),
        startDate: futureIso(10),
        endDate: futureIso(12),
        mode: 'Online',
        registrationUrl: 'https://example.com/ai',
        organizerId: 'org-1',
        status: 'Approved',
        reviewedBy: 'adm-1',
        reviewedAt: pastIso(1),
        createdAt: pastIso(3),
      },
    ],
    [
      'comp-pending',
      {
        competitionId: 'comp-pending',
        title: 'Pending Cloud Hack',
        description: 'Pending review hackathon.',
        category: 'Hackathons',
        requiredSkills: ['AWS'],
        eligibility: 'Open to university students',
        registrationDeadline: futureIso(15),
        startDate: futureIso(20),
        endDate: futureIso(21),
        mode: 'Online',
        organizerId: 'org-1',
        status: 'Pending',
        createdAt: pastIso(2),
      },
    ],
    [
      'comp-rejected',
      {
        competitionId: 'comp-rejected',
        title: 'Rejected Robotics Event',
        description: 'Incomplete venue submission.',
        category: 'Robotics',
        requiredSkills: ['C++'],
        eligibility: 'Engineering students',
        registrationDeadline: futureIso(20),
        startDate: futureIso(25),
        endDate: futureIso(26),
        mode: 'Onsite',
        location: 'Karachi',
        organizerId: 'org-1',
        status: 'Rejected',
        rejectionReason: 'Missing safety details',
        reviewedBy: 'adm-1',
        reviewedAt: pastIso(1),
        createdAt: pastIso(4),
      },
    ],
  ]);

  const saved = new Map();
  const registrations = new Map();
  const achievements = new Map();

  const originals = {
    userRepository: { ...userRepository },
    competitionRepository: { ...competitionRepository },
    savedCompetitionRepository: { ...savedCompetitionRepository },
    registrationRepository: { ...registrationRepository },
    achievementRepository: { ...achievementRepository },
    emailService: { ...emailService },
  };

  Object.assign(userRepository, {
    findById: async (id) => users.get(id) || null,
    findByEmail: async (email) =>
      [...users.values()].find((u) => u.email === String(email).trim().toLowerCase()) || null,
  });

  Object.assign(competitionRepository, {
    createCompetition: async (comp) => {
      competitions.set(comp.competitionId, comp);
      return comp;
    },
    getCompetitionById: async (id) => competitions.get(id) || null,
    getApprovedCompetitions: async () =>
      [...competitions.values()].filter((c) => c.status === 'Approved'),
    getCompetitionsByStatus: async (status) =>
      [...competitions.values()].filter((c) => c.status === status),
    getCompetitionsByOrganizer: async (orgId) =>
      [...competitions.values()].filter((c) => c.organizerId === orgId),
    updateCompetition: async (id, updates) => {
      const updated = { ...competitions.get(id), ...updates };
      competitions.set(id, updated);
      return updated;
    },
    reviewCompetition: async (id, decision, reason, adminId) => {
      const existing = competitions.get(id);
      if (!existing || existing.status !== 'Pending') {
        const err = new Error('ConditionalCheckFailedException');
        err.name = 'ConditionalCheckFailedException';
        throw err;
      }
      const updated = {
        ...existing,
        status: decision,
        reviewedAt: new Date().toISOString(),
        reviewedBy: adminId,
      };
      if (decision === 'Rejected') updated.rejectionReason = reason;
      else delete updated.rejectionReason;
      competitions.set(id, updated);
      return updated;
    },
    deleteCompetition: async (id) => {
      competitions.delete(id);
    },
  });

  Object.assign(savedCompetitionRepository, {
    saveCompetition: async (studentId, competitionId) => {
      const item = { studentId, competitionId, savedAt: new Date().toISOString() };
      saved.set(`${studentId}:${competitionId}`, item);
      return item;
    },
    getSavedCompetitions: async (studentId) =>
      [...saved.values()].filter((item) => item.studentId === studentId),
    isCompetitionSaved: async (studentId, competitionId) =>
      saved.has(`${studentId}:${competitionId}`),
    removeSavedCompetition: async (studentId, competitionId) => {
      saved.delete(`${studentId}:${competitionId}`);
    },
  });

  Object.assign(registrationRepository, {
    createRegistration: async (studentId, competitionId) => {
      const item = {
        studentId,
        competitionId,
        status: 'Registered',
        registeredAt: new Date().toISOString(),
      };
      registrations.set(`${studentId}:${competitionId}`, item);
      return item;
    },
    getRegistration: async (studentId, competitionId) =>
      registrations.get(`${studentId}:${competitionId}`) || null,
    getRegistrationsByStudent: async (studentId) =>
      [...registrations.values()].filter((r) => r.studentId === studentId),
    updateRegistrationStatus: async (studentId, competitionId, status) => {
      const key = `${studentId}:${competitionId}`;
      const now = new Date().toISOString();
      const updated = {
        ...registrations.get(key),
        status,
        updatedAt: now,
        ...(status === 'Completed' ? { completedAt: now } : {}),
        ...(status === 'Cancelled' ? { cancelledAt: now } : {}),
      };
      registrations.set(key, updated);
      return updated;
    },
    deleteRegistration: async (studentId, competitionId) => {
      registrations.delete(`${studentId}:${competitionId}`);
    },
  });

  Object.assign(achievementRepository, {
    createAchievement: async (item) => {
      const created = { ...item, createdAt: new Date().toISOString() };
      achievements.set(`${item.studentId}:${item.achievementId}`, created);
      return created;
    },
    getAchievement: async (studentId, achievementId) =>
      achievements.get(`${studentId}:${achievementId}`) || null,
    getAchievementsByStudent: async (studentId) =>
      [...achievements.values()].filter((a) => a.studentId === studentId),
    updateAchievement: async (studentId, achievementId, updates) => {
      const key = `${studentId}:${achievementId}`;
      const updated = { ...achievements.get(key), ...updates };
      achievements.set(key, updated);
      return updated;
    },
    deleteAchievement: async (studentId, achievementId) => {
      achievements.delete(`${studentId}:${achievementId}`);
    },
  });

  Object.assign(emailService, {
    getReminderStatus: async () => ({ subscribed: false, pendingConfirmation: true }),
    subscribeToReminders: async () => {},
    unsubscribeFromReminders: async () => 0,
  });

  t.after(async () => {
    Object.assign(userRepository, originals.userRepository);
    Object.assign(competitionRepository, originals.competitionRepository);
    Object.assign(savedCompetitionRepository, originals.savedCompetitionRepository);
    Object.assign(registrationRepository, originals.registrationRepository);
    Object.assign(achievementRepository, originals.achievementRepository);
    Object.assign(emailService, originals.emailService);
    if (prevUploadDir === undefined) delete process.env.UPLOAD_DIR;
    else process.env.UPLOAD_DIR = prevUploadDir;
    await fs.promises.rm(uploadDir, { recursive: true, force: true });
  });

  const tokens = {
    stu1: generateToken('stu-1'),
    stu2: generateToken('stu-2'),
    org1: generateToken('org-1'),
    org2: generateToken('org-2'),
    adm1: generateToken('adm-1'),
  };

  const api = (endpoint, { token, method = 'GET', body, headers = {} } = {}) =>
    invokeApp(app, method, `/api${endpoint}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body,
    });

  await t.test('Security: role checks block cross-role access with 403/401', async () => {
    assert.equal((await api('/competitions/my-submissions')).status, 401);
    assert.equal((await api('/competitions/my-submissions', { token: tokens.stu1 })).status, 403);
    assert.equal((await api('/admin/competitions', { token: tokens.stu1 })).status, 403);
    assert.equal((await api('/admin/competitions', { token: tokens.org1 })).status, 403);
    assert.equal(
      (await api('/admin/competitions/comp-pending/approve', { token: tokens.org1, method: 'PATCH' })).status,
      403
    );
    assert.equal((await api('/registrations', { token: tokens.org1 })).status, 403);
    assert.equal((await api('/saved-competitions', { token: tokens.adm1 })).status, 403);
    assert.equal((await api('/achievements', { token: tokens.org1 })).status, 403);
  });

  await t.test('Privacy: public endpoints omit reviewedBy, reviewedAt, rejectionReason and hide non-approved', async () => {
    const list = await api('/competitions?upcoming=1');
    assert.equal(list.status, 200);
    assert.equal(list.data.data.competitions.length, 1);
    const comp = list.data.data.competitions[0];
    assert.equal(comp.competitionId, 'comp-approved');
    assert.deepEqual(comp.organizer, { userId: 'org-1', fullName: 'Organizer One' });
    assert.equal(comp.reviewedBy, undefined);
    assert.equal(comp.reviewedAt, undefined);
    assert.equal(comp.rejectionReason, undefined);

    const pendingGet = await api('/competitions/comp-pending');
    assert.equal(pendingGet.status, 404);
    const rejectedGet = await api('/competitions/comp-rejected');
    assert.equal(rejectedGet.status, 404);
  });

  await t.test('Organizer authorization & Stage 4 Test 26 (editing Rejected returns 403)', async () => {
    const wrongOwner = await api('/competitions/comp-pending', {
      token: tokens.org2,
      method: 'PUT',
      body: { title: 'Hijack Attempt' },
    });
    assert.equal(wrongOwner.status, 403);

    const editApproved = await api('/competitions/comp-approved', {
      token: tokens.org1,
      method: 'PUT',
      body: { title: 'Changed Approved' },
    });
    assert.equal(editApproved.status, 403);

    // Stage 4 Test 26
    const editRejected = await api('/competitions/comp-rejected', {
      token: tokens.org1,
      method: 'PUT',
      body: { title: 'Resubmit Attempt' },
    });
    assert.equal(editRejected.status, 403);

    const subs = await api('/competitions/my-submissions', { token: tokens.org1 });
    assert.equal(subs.status, 200);
    const rejectedSub = subs.data.data.competitions.find((c) => c.competitionId === 'comp-rejected');
    assert.equal(rejectedSub.rejectionReason, 'Missing safety details');
    assert.equal(rejectedSub.reviewedBy, undefined);
    assert.ok(rejectedSub.organizer);

    const editPending = await api('/competitions/comp-pending', {
      token: tokens.org1,
      method: 'PUT',
      body: { title: 'Updated Pending Cloud Hack' },
    });
    assert.equal(editPending.status, 200);
    assert.equal(editPending.data.data.competition.title, 'Updated Pending Cloud Hack');
  });

  await t.test('Admin review transitions & Admin past-deadline edit', async () => {
    const emptyReject = await api('/admin/competitions/comp-pending/reject', {
      token: tokens.adm1,
      method: 'PATCH',
      body: { reason: '   ' },
    });
    assert.equal(emptyReject.status, 400);

    const approve = await api('/admin/competitions/comp-pending/approve', {
      token: tokens.adm1,
      method: 'PATCH',
    });
    assert.equal(approve.status, 200);
    assert.equal(approve.data.data.competition.status, 'Approved');

    const reReview = await api('/admin/competitions/comp-pending/reject', {
      token: tokens.adm1,
      method: 'PATCH',
      body: { reason: 'Too late' },
    });
    assert.equal(reReview.status, 409);

    const adminPastEdit = await api('/competitions/comp-approved', {
      token: tokens.adm1,
      method: 'PUT',
      body: {
        registrationDeadline: pastIso(2),
        startDate: futureIso(10),
      },
    });
    assert.equal(adminPastEdit.status, 200);

    // Restore future deadline for student registration/recommendation tests
    await api('/competitions/comp-approved', {
      token: tokens.adm1,
      method: 'PUT',
      body: { registrationDeadline: futureIso(5) },
    });
  });

  await t.test('Saved competitions, registrations, deadlines, recommendations & organizer privacy', async () => {
    const savePendingFail = await api('/saved-competitions', {
      token: tokens.stu1,
      method: 'POST',
      body: { competitionId: 'comp-rejected' },
    });
    assert.equal(savePendingFail.status, 404);

    const saveOk = await api('/saved-competitions', {
      token: tokens.stu1,
      method: 'POST',
      body: { competitionId: 'comp-approved' },
    });
    assert.equal(saveOk.status, 201);

    const dupSave = await api('/saved-competitions', {
      token: tokens.stu1,
      method: 'POST',
      body: { competitionId: 'comp-approved' },
    });
    assert.equal(dupSave.status, 409);

    const savedList = await api('/saved-competitions', { token: tokens.stu1 });
    assert.equal(savedList.status, 200);
    assert.equal(savedList.data.data.savedCompetitions.length, 1);
    assert.equal(savedList.data.data.savedCompetitions[0].competition.reviewedBy, undefined);
    assert.equal(savedList.data.data.savedCompetitions[0].competition.organizer.fullName, 'Organizer One');

    const regOk = await api('/registrations', {
      token: tokens.stu1,
      method: 'POST',
      body: { competitionId: 'comp-approved' },
    });
    assert.equal(regOk.status, 201);

    const cancelReg = await api('/registrations/comp-approved', {
      token: tokens.stu1,
      method: 'PATCH',
      body: { status: 'Cancelled' },
    });
    assert.equal(cancelReg.status, 200);
    assert.equal(cancelReg.data.data.registration.status, 'Cancelled');

    const invalidTransition = await api('/registrations/comp-approved', {
      token: tokens.stu1,
      method: 'PATCH',
      body: { status: 'Completed' },
    });
    assert.equal(invalidTransition.status, 409);

    const reReg = await api('/registrations', {
      token: tokens.stu1,
      method: 'POST',
      body: { competitionId: 'comp-approved' },
    });
    assert.equal(reReg.status, 201);

    const deadlines = await api('/deadlines/upcoming?days=7', { token: tokens.stu1 });
    assert.equal(deadlines.status, 200);
    assert.equal(deadlines.data.data.deadlines.length, 1);

    const recs = await api('/recommendations', { token: tokens.stu1 });
    assert.equal(recs.status, 200);
    // comp-approved is excluded because stu-1 is Registered, comp-pending (now Approved) matches AWS skill
    assert.equal(recs.data.data.recommendations.length, 1);
    assert.equal(recs.data.data.recommendations[0].competition.competitionId, 'comp-pending');
    assert.equal(recs.data.data.recommendations[0].competition.organizer.fullName, 'Organizer One');
  });

  await t.test('Achievements, local certificate upload/download, magic-byte validation & cross-student isolation', async () => {
    const created = await api('/achievements', {
      token: tokens.stu1,
      method: 'POST',
      body: {
        competitionName: 'AI Cup Finals',
        competitionDate: pastIso(5),
        result: '1st Place',
        description: 'Built an AI prototype.',
      },
    });
    assert.equal(created.status, 201);
    const achId = created.data.data.achievement.achievementId;

    // Cross-student isolation
    const otherStudentGet = await api(`/achievements/${achId}`, { token: tokens.stu2 });
    assert.equal(otherStudentGet.status, 404);

    // Reject spoofed file (HTML with .png filename)
    const badFile = buildMultipartFile('certificate', 'fake.png', 'image/png', Buffer.from('<html>bad</html>'));
    const badUpload = await api(`/achievements/${achId}/certificate`, {
      token: tokens.stu1,
      method: 'POST',
      headers: { 'content-type': badFile.contentType },
      body: badFile.body,
    });
    assert.equal(badUpload.status, 400);

    // Upload valid PNG signature
    const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    const okFile = buildMultipartFile('certificate', 'cert.png', 'image/png', pngBytes);
    const okUpload = await api(`/achievements/${achId}/certificate`, {
      token: tokens.stu1,
      method: 'POST',
      headers: { 'content-type': okFile.contentType },
      body: okFile.body,
    });
    assert.equal(okUpload.status, 200);
    assert.equal(okUpload.data.data.achievement.hasCertificate, true);
    assert.equal(okUpload.data.data.achievement.certificateKey, undefined);

    // Other student cannot download certificate
    const otherCert = await api(`/achievements/${achId}/certificate`, { token: tokens.stu2 });
    assert.equal(otherCert.status, 404);

    // Owner can download with ?download=1
    const dl = await api(`/achievements/${achId}/certificate?download=1`, { token: tokens.stu1 });
    assert.equal(dl.status, 200);
    assert.match(dl.headers['content-disposition'], /^attachment;/);
    assert.deepEqual(Buffer.from(dl.data), pngBytes);

    // Reminders route works
    const reminder = await api('/reminders/status', { token: tokens.stu1 });
    assert.equal(reminder.status, 200);
    assert.equal(reminder.data.data.pendingConfirmation, true);
  });

  await t.test('errorHandler distinguishes S3, SNS and DynamoDB errors', () => {
    const mockRes = () => {
      const out = {};
      return {
        status(code) {
          out.status = code;
          return this;
        },
        json(payload) {
          out.payload = payload;
          return this;
        },
        out,
      };
    };

    const s3Err = Object.assign(new Error('NoSuchBucket'), {
      name: 'NoSuchBucket',
      $metadata: { httpStatusCode: 404 },
      awsService: 's3',
    });
    const r1 = mockRes();
    errorHandler(s3Err, {}, r1, () => {});
    assert.equal(r1.out.status, 503);
    assert.match(r1.out.payload.message, /Certificate storage/);

    const snsErr = Object.assign(new Error('NotFound'), {
      name: 'NotFoundException',
      $metadata: { httpStatusCode: 404 },
      awsService: 'sns',
    });
    const r2 = mockRes();
    errorHandler(snsErr, {}, r2, () => {});
    assert.equal(r2.out.status, 503);
    assert.match(r2.out.payload.message, /Email reminder/);

    const dbErr = Object.assign(new Error('ProvisionedThroughputExceededException'), {
      name: 'ProvisionedThroughputExceededException',
      $metadata: { httpStatusCode: 400 },
    });
    const r3 = mockRes();
    errorHandler(dbErr, {}, r3, () => {});
    assert.equal(r3.out.status, 503);
    assert.match(r3.out.payload.message, /Database service/);
  });
});
