const express = require('express');
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorizeRole');
const {
  getUserAchievements,
  describeAchievement,
} = require('../services/achievements');

const router = express.Router();

router.get(
  '/me',
  authenticateToken,
  authorizeRole('student'),
  async (req, res) => {
    try {
      const categories = await getUserAchievements(req.user.userId);

      res.json({ categories });
    } catch (error) {
      console.error('Error fetching achievements:', error);
      res.status(500).json({ message: 'Failed to fetch achievements' });
    }
  }
);


router.get(
  '/unseen',
  authenticateToken,
  authorizeRole('student'),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT id, achievement_key
         FROM user_achievements
         WHERE user_id = $1 AND is_seen = FALSE
         ORDER BY earned_at, id`,
        [req.user.userId]
      );

      const achievements = result.rows
        .map((row) => ({
          id: row.id,
          ...describeAchievement(row.achievement_key),
        }))
        .filter((achievement) => achievement.name);

      res.json({ achievements });
    } catch (error) {
      console.error('Error fetching new achievements:', error);
      res.status(500).json({ message: 'Failed to fetch new achievements' });
    }
  }
);


router.post(
  '/seen',
  authenticateToken,
  authorizeRole('student'),
  async (req, res) => {
    try {
      const { ids } = req.body;

      if (
        !Array.isArray(ids) ||
        ids.length === 0 ||
        !ids.every((id) => Number.isInteger(id) && id > 0)
      ) {
        return res.status(400).json({ message: 'Invalid achievement IDs' });
      }

      await pool.query(
        `UPDATE user_achievements
         SET is_seen = TRUE
         WHERE user_id = $1 AND id = ANY($2::int[])`,
        [req.user.userId, ids]
      );

      res.json({ message: 'Achievements marked as seen' });
    } catch (error) {
      console.error('Error marking achievements as seen:', error);
      res.status(500).json({ message: 'Failed to update achievements' });
    }
  }
);


router.get(
  '/students/:studentId',
  authenticateToken,
  authorizeRole('teacher', 'manager'),
  async (req, res) => {
    try {
      const studentId = Number(req.params.studentId);

      if (!Number.isInteger(studentId) || studentId < 1) {
        return res.status(400).json({ message: 'Invalid student ID' });
      }

      const student = await pool.query(
        `SELECT u.id, u.full_name, u.group_id, g.name AS group_name
         FROM users u
         LEFT JOIN groups g ON g.id = u.group_id
         WHERE u.id = $1 AND u.role = 'student'`,
        [studentId]
      );

      if (student.rows.length === 0) {
        return res.status(404).json({ message: 'Student not found' });
      }

      if (req.user.role === 'teacher') {
        const assigned = await pool.query(
          `SELECT 1 FROM teacher_groups
           WHERE teacher_id = $1 AND group_id = $2`,
          [req.user.userId, student.rows[0].group_id]
        );

        if (assigned.rows.length === 0) {
          return res.status(403).json({
            message: 'You are not assigned to this student\'s group',
          });
        }
      }

      const categories = await getUserAchievements(studentId);

      res.json({
        student: {
          id: student.rows[0].id,
          full_name: student.rows[0].full_name,
          group_name: student.rows[0].group_name,
        },
        categories,
      });
    } catch (error) {
      console.error('Error fetching student achievements:', error);
      res.status(500).json({ message: 'Failed to fetch achievements' });
    }
  }
);


module.exports = router;
