const dotenv = require('dotenv');

dotenv.config();

const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',

  awsRegion: process.env.AWS_REGION || 'ap-southeast-2',
  // Local development only (your `aws login` profile). Leave UNSET on EC2:
  // there the instance's IAM role is used automatically.
  awsProfile: process.env.AWS_PROFILE,

  // 'local' saves certificates in server/uploads. 's3' uses the private S3 bucket.
  storageDriver: (process.env.STORAGE_DRIVER || 'local').toLowerCase(),
  s3BucketName: process.env.S3_BUCKET_NAME,

  // Deadline reminder emails (SNS topic). Empty = reminders switched off.
  snsTopicArn: process.env.SNS_TOPIC_ARN,
};

// Stop the server early if the secret is missing
if (!env.jwtSecret) {
  throw new Error('JWT_SECRET is missing. Add it to your .env file.');
}

if (!['local', 's3'].includes(env.storageDriver)) {
  throw new Error('STORAGE_DRIVER must be "local" or "s3".');
}

if (
  env.storageDriver === 's3' &&
  (!env.s3BucketName || env.s3BucketName.startsWith('replace_with'))
) {
  throw new Error('S3_BUCKET_NAME must be set to a real bucket when STORAGE_DRIVER=s3.');
}

module.exports = env;