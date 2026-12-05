
// Controlled Admin creation. Run manually from the command line.
// Public registration can never create an Admin.
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const userRepository = require('../src/repositories/userRepository');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function main() {
  const [fullName, rawEmail] = process.argv.slice(2);
  const password = process.env.ADMIN_PASSWORD;

  if (!fullName || !rawEmail || !password) {
    console.error('Usage:');
    console.error('  $env:ADMIN_PASSWORD = "YourPassword1"');
    console.error('  node server/scripts/createAdmin.js "Full Name" admin@example.com');
    process.exit(1);
  }

  const email = rawEmail.trim().toLowerCase();

  if (!EMAIL_PATTERN.test(email)) {
    console.error('Invalid email address.');
    process.exit(1);
  }

  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    console.error('Password must be at least 8 characters with a letter and a number.');
    process.exit(1);
  }

  const existing = await userRepository.findByEmail(email);
  if (existing) {
    console.error('A user with this email already exists.');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await userRepository.createUser({
    userId: crypto.randomUUID(),
    fullName: fullName.trim(),
    email,
    passwordHash,
    role: 'Admin',
    skills: [],
    interests: [],
    createdAt: new Date().toISOString(),
  });

  console.log(`Admin created: ${admin.email} (userId: ${admin.userId})`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Failed to create admin:', error.name, '-', error.message);
    process.exit(1);
  });
