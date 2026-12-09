const multer = require('multer');
const AppError = require('../utils/AppError');
const { MAX_CERTIFICATE_BYTES } = require('../config/constants');

// The file is held in memory (max 5 MB), checked, then handed to the storage service.
// Only ONE file, in the form field named "certificate".
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_CERTIFICATE_BYTES, files: 1, fields: 5 },
}).single('certificate');

const uploadCertificate = (req, res, next) => {
  upload(req, res, (error) => {
    if (!error) return next();

    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('Certificate must be 5 MB or smaller', 413));
      }
      if (error.code === 'LIMIT_UNEXPECTED_FILE') {
        return next(new AppError('Upload exactly one file in the "certificate" field', 400));
      }
    }

    return next(new AppError('Invalid upload request', 400));
  });
};

module.exports = uploadCertificate;