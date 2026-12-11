// Certificate storage. Two drivers, chosen by STORAGE_DRIVER in .env:
//   local -> files in server/uploads (development, no AWS needed)
//   s3    -> private S3 bucket (Stage 7: not enabled or tested yet)
// Both drivers offer the same three functions, so the rest of the
// backend never knows which one is used.
const fs = require('fs');
const path = require('path');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { getClientConfig } = require('../config/aws');

// ---------- Local driver ----------

const getUploadRoot = () =>
  path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads'));

// Resolves a key to a file path and refuses anything that escapes the uploads folder
const localPathFor = (key) => {
  const root = getUploadRoot();
  const fullPath = path.resolve(root, key);

  if (!fullPath.startsWith(root + path.sep)) {
    throw new AppError('Invalid file key', 400);
  }
  return fullPath;
};

const localDriver = {
  async save(key, buffer) {
    const fullPath = localPathFor(key);
    await fs.promises.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.promises.writeFile(fullPath, buffer, { flag: 'wx' }); // never overwrite
  },

  async stream(key) {
    const fullPath = localPathFor(key);
    try {
      await fs.promises.access(fullPath);
    } catch (error) {
      throw new AppError('Certificate file not found', 404);
    }
    return fs.createReadStream(fullPath);
  },

  async remove(key) {
    await fs.promises.rm(localPathFor(key), { force: true });
  },
};

// ---------- S3 driver (Stage 7) ----------
// Credentials: the AWS default credential chain (an IAM role on EC2).
// The bucket must stay PRIVATE: certificates are only served through our API.

let s3Cache = null;

const loadS3 = () => {
  if (s3Cache) return s3Cache;

  let sdk;
  try {
    sdk = require('@aws-sdk/client-s3');
  } catch (error) {
    throw new Error(
      'STORAGE_DRIVER=s3 needs the package @aws-sdk/client-s3. Run "npm install @aws-sdk/client-s3" inside the server folder.'
    );
  }

  s3Cache = { sdk, client: new sdk.S3Client(getClientConfig()) };
  return s3Cache;
};

const tagS3Error = (error) => {
  if (error && !error.isOperational) {
    error.awsService = 's3';
  }
  return error;
};

const s3Driver = {
  async save(key, buffer, contentType) {
    const { sdk, client } = loadS3();
    try {
      await client.send(
        new sdk.PutObjectCommand({
          Bucket: env.s3BucketName,
          Key: key,
          Body: buffer,
          ContentType: contentType,
          ServerSideEncryption: 'AES256',
        })
      );
    } catch (error) {
      throw tagS3Error(error);
    }
  },

  async stream(key) {
    const { sdk, client } = loadS3();
    try {
      const response = await client.send(
        new sdk.GetObjectCommand({ Bucket: env.s3BucketName, Key: key })
      );
      return response.Body;
    } catch (error) {
      if (error.name === 'NoSuchKey') throw new AppError('Certificate file not found', 404);
      throw tagS3Error(error);
    }
  },

  async remove(key) {
    const { sdk, client } = loadS3();
    try {
      await client.send(new sdk.DeleteObjectCommand({ Bucket: env.s3BucketName, Key: key }));
    } catch (error) {
      throw tagS3Error(error);
    }
  },
};

// ---------- Public functions ----------

const driver = () => (env.storageDriver === 's3' ? s3Driver : localDriver);

const saveCertificate = (key, buffer, contentType) => driver().save(key, buffer, contentType);
const getCertificateStream = (key) => driver().stream(key);
const deleteCertificate = (key) => driver().remove(key);

module.exports = { saveCertificate, getCertificateStream, deleteCertificate };