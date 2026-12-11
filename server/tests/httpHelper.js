const http = require('http');
const { PassThrough, Readable } = require('stream');

// Invokes an Express app in-process without opening a TCP socket
// (works reliably even in sandboxed environments without loopback sockets).
const invokeApp = (app, method, url, { headers = {}, body } = {}) =>
  new Promise((resolve, reject) => {
    const inSocket = new PassThrough();
    inSocket.remoteAddress = '127.0.0.1';
    inSocket.encrypted = false;

    const req = new http.IncomingMessage(inSocket);
    req.method = method.toUpperCase();
    req.url = url;
    req.originalUrl = url;
    req.httpVersion = '1.1';
    req.httpVersionMajor = 1;
    req.httpVersionMinor = 1;

    const normalizedHeaders = {};
    Object.entries(headers).forEach(([k, v]) => {
      if (v !== undefined) normalizedHeaders[k.toLowerCase()] = String(v);
    });

    let payloadBuffer = null;
    if (body !== undefined && body !== null) {
      if (Buffer.isBuffer(body)) {
        payloadBuffer = body;
      } else if (typeof body === 'string') {
        payloadBuffer = Buffer.from(body, 'utf8');
      } else {
        payloadBuffer = Buffer.from(JSON.stringify(body), 'utf8');
        if (!normalizedHeaders['content-type']) {
          normalizedHeaders['content-type'] = 'application/json';
        }
      }
      if (!normalizedHeaders['content-length']) {
        normalizedHeaders['content-length'] = String(payloadBuffer.length);
      }
    }

    req.headers = normalizedHeaders;
    req.rawHeaders = Object.entries(normalizedHeaders).flat();

    const outSocket = new PassThrough();
    outSocket.on('data', () => {}); // drain raw HTTP wire bytes written by ServerResponse

    const res = new http.ServerResponse(req);
    res.assignSocket(outSocket);

    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      }
      return origWrite(chunk, encoding, cb);
    };

    res.end = (chunk, encoding, cb) => {
      if (chunk && typeof chunk !== 'function') {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      }
      return origEnd(chunk, encoding, cb);
    };

    res.on('finish', () => {
      const raw = Buffer.concat(chunks);
      const resHeaders = {};
      Object.entries(res.getHeaders()).forEach(([k, v]) => {
        resHeaders[k.toLowerCase()] = Array.isArray(v) ? v.join(', ') : String(v);
      });
      const contentType = resHeaders['content-type'] || '';
      let data = raw;
      if (contentType.includes('application/json')) {
        try {
          data = JSON.parse(raw.toString('utf8'));
        } catch {
          data = raw.toString('utf8');
        }
      }
      resolve({ status: res.statusCode, headers: resHeaders, data });
    });

    res.on('error', reject);
    app(req, res);

    process.nextTick(() => {
      if (payloadBuffer) Readable.prototype.push.call(req, payloadBuffer);
      req.complete = true;
      Readable.prototype.push.call(req, null);
    });
  });

// Builds a valid multipart/form-data buffer for multer file upload tests
const buildMultipartFile = (fieldName, filename, contentType, fileBuffer) => {
  const boundary = '----CompeteHubBoundary7MA4YWxkTrZu0gW';
  const head = Buffer.from(
    `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="${fieldName}"; filename="${filename}"\r\n` +
      `Content-Type: ${contentType}\r\n\r\n`,
    'utf8'
  );
  const tail = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8');
  return {
    contentType: `multipart/form-data; boundary=${boundary}`,
    body: Buffer.concat([head, fileBuffer, tail]),
  };
};

module.exports = { invokeApp, buildMultipartFile };
