//npm install nodemailer

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const usersRouter = require('./routes/users');
const managerRouter = require('./routes/manager');
const announcementsRouter = require('./routes/announcements');
const lessonsRouter = require('./routes/lessons');
const groupsRouter = require('./routes/groups');
const gradesRouter = require('./routes/grades');
const achievementsRouter = require('./routes/achievements');
const notificationsRoutes = require('./routes/notifications');
const coursesRouter = require('./routes/courses');

const app = express();

app.use(cors({
  origin: 'http://localhost:5173',
}));

app.use(express.json());


app.use('/api/users', usersRouter);
app.use('/api/manager', managerRouter);
app.use('/api/announcements', announcementsRouter);
app.use('/api/lessons', lessonsRouter);
app.use('/api/groups', groupsRouter);
app.use('/api/grades', gradesRouter);
app.use('/api/achievements', achievementsRouter);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/courses', coursesRouter);


app.get('/', (req, res) => {
  res.send('UniCore backend is running!');
});

app.get('/api/health', (req, res) => {
  res.json({
    message: 'UniCore backend is running!',
  });
});


app.get('/api/db-check', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT current_database() AS database'
    );

    res.json({
      message: 'PostgreSQL connected successfully!',
      database: result.rows[0].database,
    });
  } catch (error) {
    console.error('Database connection error:', error.message);

    res.status(500).json({
      message: 'Database connection failed',
    });
  }
});


const authenticateToken = require('./middleware/auth');
const authorizeRole = require('./middleware/authorizeRole');

app.get(
  '/api/manager/test',
  authenticateToken,
  authorizeRole('manager'),
  (req, res) => {
    res.json({
      message: 'Access granted to manager',
    });
  }
);

app.get(
  '/api/student/test',
  authenticateToken,
  authorizeRole('student'),
  (req, res) => {
    res.json({
      message: 'Access granted to student',
    });
  }
);


const PORT = process.env.PORT || 6000;

app.listen(PORT, () => {
  console.log(`UniCore server running on port ${PORT}`);
});
