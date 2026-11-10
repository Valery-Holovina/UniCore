const express = require('express');
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorizeRole');

const router = express.Router();

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const LESSON_SELECT = `
  SELECT
    l.id,
    l.group_id,
    g.name AS group_name,
    l.teacher_id,
    u.full_name AS teacher_name,
    l.subject,
    l.room,
    to_char(l.starts_at, 'YYYY-MM-DD"T"HH24:MI:SS') AS starts_at,
    to_char(l.ends_at, 'YYYY-MM-DD"T"HH24:MI:SS') AS ends_at
  FROM lessons l
  JOIN groups g ON g.id = l.group_id
  JOIN users u ON u.id = l.teacher_id
`;

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { from, to, group_id } = req.query;

    const conditions = [];
    const params = [];

    if (req.user.role === 'student') {
      const me = await pool.query(
        'SELECT group_id FROM users WHERE id = $1',
        [req.user.userId]
      );

      const groupId = me.rows[0]?.group_id;

      if (!groupId) {
        return res.json({ lessons: [] });
      }

      params.push(groupId);
      conditions.push(`l.group_id = $${params.length}`);
    } else if (req.user.role === 'teacher') {
      params.push(req.user.userId);
      conditions.push(`l.teacher_id = $${params.length}`);
    } else if (group_id) {
      const groupId = Number(group_id);

      if (!Number.isInteger(groupId) || groupId < 1) {
        return res.status(400).json({ message: 'Invalid group ID' });
      }

      params.push(groupId);
      conditions.push(`l.group_id = $${params.length}`);
    }

    if (from) {
      if (!DATE_RE.test(from)) {
        return res.status(400).json({ message: 'Invalid "from" date' });
      }

      params.push(from);
      conditions.push(`l.starts_at >= $${params.length}::date`);
    }

    if (to) {
      if (!DATE_RE.test(to)) {
        return res.status(400).json({ message: 'Invalid "to" date' });
      }

      params.push(to);
      conditions.push(`l.starts_at < $${params.length}::date`);
    }

    const where = conditions.length
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const result = await pool.query(
      `${LESSON_SELECT} ${where} ORDER BY l.starts_at`,
      params
    );

    res.json({ lessons: result.rows });
  } catch (error) {
    console.error('Error fetching lessons:', error);
    res.status(500).json({ message: 'Failed to fetch lessons' });
  }
});


router.post(
  '/',
  authenticateToken,
  authorizeRole('manager'),
  async (req, res) => {
    try {
      const { group_id, teacher_id, subject, room, starts_at, ends_at } =
        req.body;

      const groupId = Number(group_id);
      const teacherId = Number(teacher_id);

      if (
        !Number.isInteger(groupId) ||
        !Number.isInteger(teacherId) ||
        typeof subject !== 'string' ||
        !subject.trim() ||
        !starts_at ||
        !ends_at
      ) {
        return res.status(400).json({
          message: 'Group, teacher, subject, start and end time are required',
        });
      }

      if (subject.trim().length > 100) {
        return res.status(400).json({
          message: 'Subject must be 100 characters or fewer',
        });
      }

      if (typeof room === 'string' && room.trim().length > 50) {
        return res.status(400).json({
          message: 'Room must be 50 characters or fewer',
        });
      }

      const start = new Date(starts_at);
      const end = new Date(ends_at);

      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return res.status(400).json({ message: 'Invalid date or time' });
      }

      if (end <= start) {
        return res.status(400).json({
          message: 'The lesson must end after it starts',
        });
      }

      if (end - start > 12 * 60 * 60 * 1000) {
        return res.status(400).json({
          message: 'A lesson cannot be longer than 12 hours',
        });
      }

      const teacher = await pool.query(
        `SELECT id FROM users WHERE id = $1 AND role = 'teacher'`,
        [teacherId]
      );

      if (teacher.rows.length === 0) {
        return res.status(400).json({ message: 'Teacher not found' });
      }

      const group = await pool.query(
        'SELECT id FROM groups WHERE id = $1',
        [groupId]
      );

      if (group.rows.length === 0) {
        return res.status(400).json({ message: 'Group not found' });
      }

      await pool.query(
        `INSERT INTO teacher_groups (teacher_id, group_id)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING`,
        [teacherId, groupId]
      );

      const result = await pool.query(
        `INSERT INTO lessons
           (group_id, teacher_id, subject, room, starts_at, ends_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [
          groupId,
          teacherId,
          subject.trim(),
          room && room.trim() ? room.trim() : null,
          starts_at,
          ends_at,
        ]
      );

      res.status(201).json({
        message: 'Lesson added successfully',
        id: result.rows[0].id,
      });
    } catch (error) {
      console.error('Error creating lesson:', error);
      res.status(500).json({ message: 'Failed to create lesson' });
    }
  }
);


router.delete(
  '/:id',
  authenticateToken,
  authorizeRole('manager'),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ message: 'Invalid lesson ID' });
      }

      const result = await pool.query(
        `DELETE FROM lessons
         WHERE id = $1 AND starts_at > CURRENT_TIMESTAMP
         RETURNING id`,
        [id]
      );

      if (result.rows.length === 0) {
        const existing = await pool.query(
          'SELECT id FROM lessons WHERE id = $1',
          [id]
        );

        if (existing.rows.length === 0) {
          return res.status(404).json({ message: 'Lesson not found' });
        }

        return res.status(409).json({
          message: 'A lesson that has already started cannot be removed',
        });
      }

      res.json({ message: 'Lesson removed successfully' });
    } catch (error) {
      console.error('Error deleting lesson:', error);
      res.status(500).json({ message: 'Failed to delete lesson' });
    }
  }
);


module.exports = router;