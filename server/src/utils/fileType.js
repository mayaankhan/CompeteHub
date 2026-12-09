// Detects the REAL type of an uploaded file from its first bytes ("magic numbers").
// We never trust the filename or the type the browser claims.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const detectFileType = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 8) return null;

  if (buffer.subarray(0, 5).toString('latin1') === '%PDF-') {
    return { ext: 'pdf', mime: 'application/pdf' };
  }

  if (buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return { ext: 'png', mime: 'image/png' };
  }

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }

  return null; // anything else is rejected
};

module.exports = { detectFileType };