const { randomUUID } = require('crypto');

const CERTIFICATE_TYPES = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
};

// Hides the internal storage key and tells the client whether a certificate exists
const formatAchievement = (achievement) => {
  const { certificateKey, ...rest } = achievement;
  return { ...rest, hasCertificate: Boolean(certificateKey) };
};

// The server decides the storage key. The original filename is never used.
// studentId and achievementId come from the token and the database (UUIDs).
const buildCertificateKey = (studentId, achievementId, ext) => {
  if (!CERTIFICATE_TYPES[ext]) {
    throw new Error('Unsupported certificate type');
  }
  return `certificates/${studentId}/${achievementId}/${randomUUID()}.${ext}`;
};

const certificateContentType = (keyOrExtension) => {
  const ext = String(keyOrExtension).split('.').pop().toLowerCase();
  return CERTIFICATE_TYPES[ext] || 'application/octet-stream';
};

// A safe name for the browser's "Save as" dialog
const safeDownloadName = (baseName, ext) => {
  const cleaned = String(baseName || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  return cleaned ? `${cleaned}-certificate.${ext}` : `certificate.${ext}`;
};

module.exports = {
  formatAchievement,
  buildCertificateKey,
  certificateContentType,
  safeDownloadName,
};