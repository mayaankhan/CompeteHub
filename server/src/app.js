const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const notFound = require('./middleware/notFoundMiddleware');
const errorHandler = require('./middleware/errorMiddleware');

// TEMPORARY, only for testing roles. We delete these 2 imports and the test route later.
const { protect } = require('./middleware/authMiddleware');
const { authorizeRoles } = require('./middleware/roleMiddleware');

const app = express();

app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CompeteHub API is running',
  });
});

app.use('/api/auth', authRoutes);

// TEMPORARY test route: only Organizers can open it
app.get('/api/test/organizer-only', protect, authorizeRoles('Organizer'), (req, res) => {
  res.json({ success: true, message: 'Hello Organizer', data: {} });
});

// These two must stay LAST
app.use(notFound);
app.use(errorHandler);

module.exports = app;