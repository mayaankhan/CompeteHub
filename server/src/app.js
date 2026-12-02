const express = require('express');
const cors = require('cors');
const env = require('./config/env');

const app = express();

// Only allow our React app to call this API
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  })
);

// Lets Express read JSON sent in request bodies
app.use(express.json());

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CompeteHub API is running',
  });
});

module.exports = app;