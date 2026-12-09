const test = require('node:test');
const assert = require('node:assert/strict');
const { detectFileType } = require('../src/utils/fileType');
const {
  formatAchievement,
  buildCertificateKey,
  certificateContentType,
  safeDownloadName,
} = require('../src/utils/achievementHelpers');

// ----- real file type detection -----

test('detects a PDF from its first bytes', () => {
  assert.deepEqual(detectFileType(Buffer.from('%PDF-1.7\n1 0 obj')), {
    ext: 'pdf',
    mime: 'application/pdf',
  });
});

test('detects a PNG from its signature', () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
  assert.deepEqual(detectFileType(png), { ext: 'png', mime: 'image/png' });
});

test('detects a JPEG from its signature', () => {
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
  assert.deepEqual(detectFileType(jpg), { ext: 'jpg', mime: 'image/jpeg' });
});

test('rejects HTML or script content, whatever the file is named', () => {
  assert.equal(detectFileType(Buffer.from('<html><script>alert(1)</script></html>')), null);
});

test('rejects a Windows executable', () => {
  assert.equal(detectFileType(Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00])), null);
});

test('rejects empty and very short buffers', () => {
  assert.equal(detectFileType(Buffer.alloc(0)), null);
  assert.equal(detectFileType(Buffer.from('%PDF')), null);
});

// ----- helpers -----

test('formatAchievement hides the storage key and flags that a certificate exists', () => {
  const result = formatAchievement({
    achievementId: 'a1',
    competitionName: 'Hack',
    certificateKey: 'certificates/s/a/x.pdf',
  });
  assert.equal(result.hasCertificate, true);
  assert.equal('certificateKey' in result, false);
  assert.equal(result.competitionName, 'Hack');
});

test('formatAchievement reports no certificate when there is no key', () => {
  assert.equal(formatAchievement({ achievementId: 'a1' }).hasCertificate, false);
});

test('buildCertificateKey is built from ids, is unique, and ignores any filename', () => {
  const first = buildCertificateKey('student-1', 'ach-1', 'pdf');
  const second = buildCertificateKey('student-1', 'ach-1', 'pdf');
  assert.match(first, /^certificates\/student-1\/ach-1\/[0-9a-f-]{36}\.pdf$/);
  assert.notEqual(first, second);
});

test('buildCertificateKey rejects unsupported extensions', () => {
  assert.throws(() => buildCertificateKey('s', 'a', 'exe'), /Unsupported certificate type/);
  assert.throws(() => buildCertificateKey('s', 'a', '../x'), /Unsupported certificate type/);
});

test('certificateContentType maps extensions and keys', () => {
  assert.equal(certificateContentType('pdf'), 'application/pdf');
  assert.equal(certificateContentType('certificates/s/a/x.png'), 'image/png');
  assert.equal(certificateContentType('x.JPG'), 'image/jpeg');
  assert.equal(certificateContentType('x.bin'), 'application/octet-stream');
});

test('safeDownloadName removes unsafe characters', () => {
  assert.equal(
    safeDownloadName('National Programming Challenge!', 'pdf'),
    'National-Programming-Challenge-certificate.pdf'
  );
  assert.equal(safeDownloadName('Café "Hack" ../../etc', 'png'), 'Cafe-Hack-etc-certificate.png');
});

test('safeDownloadName falls back when nothing usable is left', () => {
  assert.equal(safeDownloadName('???', 'png'), 'certificate.png');
  assert.equal(safeDownloadName(undefined, 'jpg'), 'certificate.jpg');
});