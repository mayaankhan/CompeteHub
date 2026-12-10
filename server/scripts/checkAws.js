// Read-only AWS check from your laptop: run "node scripts/checkAws.js" in the server folder.
const env = require('../src/config/env');
const storage = require('../src/services/s3Service');
const emailService = require('../src/services/emailService');

const readAll = async (stream) => {
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks);
};

(async () => {
  console.log('Storage driver:', env.storageDriver);

  if (env.storageDriver === 's3') {
    const key = `certificates/_connectivity-check/${Date.now()}.pdf`;
    const content = Buffer.from('%PDF-1.4 connectivity check');

    await storage.saveCertificate(key, content, 'application/pdf');
    const same = (await readAll(await storage.getCertificateStream(key))).equals(content);
    await storage.deleteCertificate(key);

    console.log('S3 write, read and delete:', same ? 'OK' : 'CONTENT MISMATCH');
  } else {
    console.log('S3 check skipped (STORAGE_DRIVER is not s3)');
  }

  if (env.snsTopicArn) {
    const status = await emailService.getReminderStatus('connectivity-check@example.com');
    console.log('SNS list subscriptions: OK', status);
  } else {
    console.log('SNS check skipped (SNS_TOPIC_ARN is empty)');
  }
})().catch((error) => {
  console.error('FAILED:', error.name, '-', error.message);
  process.exit(1);
});