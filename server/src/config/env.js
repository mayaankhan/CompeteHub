const dotenv = require('dotenv');

dotenv.config();

const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  awsRegion: process.env.AWS_REGION,
};

// Stop the server early if the secret is missing
if (!env.jwtSecret) {
  throw new Error('JWT_SECRET is missing. Add it to your .env file.');
}

module.exports = env;