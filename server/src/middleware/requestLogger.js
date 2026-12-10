// One JSON line per request. On EC2, CloudWatch can collect these lines.
// Deliberately NOT logged: request bodies, headers, tokens, query strings.
const requestLogger = (req, res, next) => {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;

    console.log(
      JSON.stringify({
        time: new Date().toISOString(),
        method: req.method,
        path: req.originalUrl.split('?')[0],
        status: res.statusCode,
        ms: Math.round(durationMs),
        userId: req.user?.userId,
      })
    );
  });

  next();
};

module.exports = requestLogger;