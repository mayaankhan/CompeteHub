const test = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-for-auth-suite';
process.env.STORAGE_DRIVER = 'local';

const userRepository = require('../src/repositories/userRepository');
const app = require('../src/app');
const { invokeApp } = require('./httpHelper');

const createInMemoryUsers = () => {
  const users = new Map();

  const stubs = {
    async createUser(userData) {
      const user = {
        ...userData,
        email: String(userData.email).trim().toLowerCase(),
      };
      users.set(user.userId, user);
      return user;
    },
    async findByEmail(email) {
      const target = String(email).trim().toLowerCase();
      for (const user of users.values()) {
        if (user.email === target) return user;
      }
      return null;
    },
    async findById(userId) {
      return users.get(userId) || null;
    },
    async updateUser(userId, updates) {
      const existing = users.get(userId);
      if (!existing) return null;
      const updated = { ...existing, ...updates };
      users.set(userId, updated);
      return updated;
    },
  };

  return { users, stubs };
};

test('Auth & User Profile API suite', async (t) => {
  const original = {
    createUser: userRepository.createUser,
    findByEmail: userRepository.findByEmail,
    findById: userRepository.findById,
    updateUser: userRepository.updateUser,
  };

  const { stubs } = createInMemoryUsers();
  Object.assign(userRepository, stubs);

  t.after(() => {
    Object.assign(userRepository, original);
  });

  const request = (path, options = {}) =>
    invokeApp(app, options.method || 'GET', `/api${path}`, {
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
      body: options.body,
    }).then(({ status, data }) => ({ status, body: data }));

  let studentToken;

  await t.test('GET /api/health returns 200', async () => {
    const { status, body } = await request('/health');
    assert.equal(status, 200);
    assert.equal(body.success, true);
  });

  await t.test('POST /api/auth/register requires matching confirmPassword', async () => {
    const { status, body } = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Ayesha Khan',
        email: 'ayesha@example.com',
        password: 'Password1',
        confirmPassword: 'Mismatch1',
        role: 'Student',
      }),
    });
    assert.equal(status, 400);
    assert.equal(body.success, false);
  });

  await t.test('POST /api/auth/register blocks Admin role', async () => {
    const { status } = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Evil Admin',
        email: 'evil@example.com',
        password: 'Password1',
        confirmPassword: 'Password1',
        role: 'Admin',
      }),
    });
    assert.equal(status, 400);
  });

  await t.test('POST /api/auth/register creates Student and strips passwordHash', async () => {
    const { status, body } = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Ayesha Khan',
        email: 'Ayesha@Example.com',
        password: 'Password1',
        confirmPassword: 'Password1',
        role: 'Student',
        skills: ['Python'],
        interests: ['Artificial Intelligence'],
      }),
    });
    assert.equal(status, 201);
    assert.equal(body.data.user.email, 'ayesha@example.com');
    assert.equal(body.data.user.role, 'Student');
    assert.equal(body.data.user.passwordHash, undefined);
    assert.ok(body.data.token);
    studentToken = body.data.token;
  });

  await t.test('POST /api/auth/register returns 409 on duplicate email', async () => {
    const { status } = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Ayesha Clone',
        email: 'ayesha@example.com',
        password: 'Password1',
        confirmPassword: 'Password1',
        role: 'Student',
      }),
    });
    assert.equal(status, 409);
  });

  await t.test('POST /api/auth/login returns 401 on wrong password and 200 on valid credentials', async () => {
    const bad = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'ayesha@example.com', password: 'WrongPassword1' }),
    });
    assert.equal(bad.status, 401);

    const ok = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'ayesha@example.com', password: 'Password1' }),
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.data.user.passwordHash, undefined);
    assert.ok(ok.body.data.token);
  });

  await t.test('GET /api/auth/me enforces token and returns sanitized user', async () => {
    const unauth = await request('/auth/me');
    assert.equal(unauth.status, 401);

    const invalid = await request('/auth/me', {
      headers: { Authorization: 'Bearer not-a-real-jwt' },
    });
    assert.equal(invalid.status, 401);

    const me = await request('/auth/me', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.fullName, 'Ayesha Khan');
    assert.equal(me.body.data.user.passwordHash, undefined);
  });

  await t.test('PUT /api/users/profile updates student skills/interests and blocks organizer skills', async () => {
    const updated = await request('/users/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ skills: ['Python', 'AWS'], interests: ['Hackathons'] }),
    });
    assert.equal(updated.status, 200);
    assert.deepEqual(updated.body.data.user.skills, ['Python', 'AWS']);

    const orgReg = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Org User',
        email: 'org@example.com',
        password: 'Password1',
        confirmPassword: 'Password1',
        role: 'Organizer',
      }),
    });
    const orgToken = orgReg.body.data.token;

    const orgSkillUpdate = await request('/users/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${orgToken}` },
      body: JSON.stringify({ skills: ['AWS'] }),
    });
    assert.equal(orgSkillUpdate.status, 400);
  });
});
