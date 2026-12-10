const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const competitionRoutes = require('./routes/competitionRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const savedCompetitionRoutes = require('./routes/savedCompetitionRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const deadlineRoutes = require('./routes/deadlineRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const achievementRoutes = require('./routes/achievementRoutes');
const adminRoutes = require('./routes/adminRoutes');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFoundMiddleware');
const errorHandler = require('./middleware/errorMiddleware');

const app = express();

app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
    exposedHeaders: ['Content-Disposition'],
  })
);
app.use(express.json());
app.use(requestLogger);

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CompeteHub API is running',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/competitions', competitionRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/saved-competitions', savedCompetitionRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/deadlines', deadlineRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/admin', adminRoutes);

// These two must stay LAST
app.use(notFound);
app.use(errorHandler);

module.exports = app;