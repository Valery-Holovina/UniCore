
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const usersRouter = require('./routes/users');
const managerRouter = require('./routes/manager');
const announcementsRouter = require('./routes/announcements');
const authenticateToken = require('./middleware/auth');
const authorizeRole = require('./middleware/authorizeRole');
const lessonsRouter = require('./routes/lessons');
const groupsRouter = require('./routes/groups');
const notificationsRoutes = require('./routes/notifications');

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
app.use('/api/notifications', notificationsRoutes);


//-------------- Test -------------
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
//-------

app.get('/api/users', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, full_name, email, role, created_at FROM users ORDER BY id'
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching users:', error.message);

    res.status(500).json({
      message: 'Failed to fetch users',
    });
  }
});
app.get('/api/users/me', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, full_name, email, role, created_at
       FROM users
       WHERE id = $1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('Error fetching current user:', error.message);

    res.status(500).json({
      message: 'Failed to fetch current user',
    });
  }
});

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

