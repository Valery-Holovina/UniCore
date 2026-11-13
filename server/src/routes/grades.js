const express = require('express');
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorizeRole');
const { evaluateAchievements } = require('../services/achievements');

const router = express.Router();

const MIN_GRADE = 1;
const MAX_GRADE = 12;

const PERIOD_CONDITIONS = {
  all: '',
  year: `AND l.starts_at >= CURRENT_TIMESTAMP - INTERVAL '1 year'`,
  month: `AND l.starts_at >= CURRENT_TIMESTAMP - INTERVAL '1 month'`,
};

function parseId(value) {
  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
}

async function getStudentGrades(studentId, period) {
  const periodCondition = PERIOD_CONDITIONS[period];

  const grades = await pool.query(
    `SELECT
       g.id,
       g.value,
       l.id AS lesson_id,
       l.subject,
       t.full_name AS teacher_name,
       to_char(l.starts_at, 'YYYY-MM-DD"T"HH24:MI:SS') AS lesson_date
     FROM grades g
     JOIN lessons l ON l.id = g.lesson_id
     LEFT JOIN users t ON t.id = l.teacher_id
     WHERE g.student_id = $1 ${periodCondition}
     ORDER BY l.starts_at DESC`,
    [studentId]
  );

  const summary = await pool.query(
    `SELECT
       ROUND(AVG(g.value), 2) AS average,
       COUNT(*)::int AS total
     FROM grades g
     JOIN lessons l ON l.id = g.lesson_id
     WHERE g.student_id = $1 ${periodCondition}`,
    [studentId]
  );

  const average = summary.rows[0].average;

  return {
    grades: grades.rows,
    average: average === null ? null : Number(average),
    total: summary.rows[0].total,
  };
}

async function teacherHasGroup(teacherId, groupId) {
  const result = await pool.query(
    `SELECT 1 FROM teacher_groups
     WHERE teacher_id = $1 AND group_id = $2`,
    [teacherId, groupId]
  );

  return result.rows.length > 0;
}


router.get(
  '/groups',
  authenticateToken,
  authorizeRole('teacher', 'manager'),
  async (req, res) => {
    try {
      const result =
        req.user.role === 'teacher'
          ? await pool.query(
              `SELECT g.id, g.name
               FROM groups g
               JOIN teacher_groups tg ON tg.group_id = g.id
               WHERE tg.teacher_id = $1
               ORDER BY g.name`,
              [req.user.userId]
            )
          : await pool.query('SELECT id, name FROM groups ORDER BY name');

      res.json({ groups: result.rows });
    } catch (error) {
      console.error('Error fetching grade groups:', error);
      res.status(500).json({ message: 'Failed to fetch groups' });
    }
  }
);


router.get(
  '/groups/:groupId/students',
  authenticateToken,
  authorizeRole('teacher', 'manager'),
  async (req, res) => {
    try {
      const groupId = parseId(req.params.groupId);

      if (!groupId) {
        return res.status(400).json({ message: 'Invalid group ID' });
      }

      if (
        req.user.role === 'teacher' &&
        !(await teacherHasGroup(req.user.userId, groupId))
      ) {
        return res.status(403).json({
          message: 'You are not assigned to this group',
        });
      }

      const result = await pool.query(
        `SELECT id, full_name
         FROM users
         WHERE role = 'student' AND group_id = $1
         ORDER BY full_name`,
        [groupId]
      );

      res.json({ students: result.rows });
    } catch (error) {
      console.error('Error fetching group students:', error);
      res.status(500).json({ message: 'Failed to fetch students' });
    }
  }
);


router.get(
  '/groups/:groupId/lessons',
  authenticateToken,
  authorizeRole('teacher'),
  async (req, res) => {
    try {
      const groupId = parseId(req.params.groupId);

      if (!groupId) {
        return res.status(400).json({ message: 'Invalid group ID' });
      }

      if (!(await teacherHasGroup(req.user.userId, groupId))) {
        return res.status(403).json({
          message: 'You are not assigned to this group',
        });
      }

      const result = await pool.query(
        `SELECT
           id,
           subject,
           room,
           to_char(starts_at, 'YYYY-MM-DD"T"HH24:MI:SS') AS starts_at,
           to_char(ends_at, 'YYYY-MM-DD"T"HH24:MI:SS') AS ends_at
         FROM lessons
         WHERE group_id = $1
           AND teacher_id = $2
           AND starts_at <= CURRENT_TIMESTAMP
         ORDER BY starts_at DESC`,
        [groupId, req.user.userId]
      );

      res.json({ lessons: result.rows });
    } catch (error) {
      console.error('Error fetching group lessons:', error);
      res.status(500).json({ message: 'Failed to fetch lessons' });
    }
  }
);


router.get(
  '/lessons/:lessonId',
  authenticateToken,
  authorizeRole('teacher'),
  async (req, res) => {
    try {
      const lessonId = parseId(req.params.lessonId);

      if (!lessonId) {
        return res.status(400).json({ message: 'Invalid lesson ID' });
      }

      const lesson = await pool.query(
        `SELECT id, group_id, subject
         FROM lessons
         WHERE id = $1 AND teacher_id = $2`,
        [lessonId, req.user.userId]
      );

      if (lesson.rows.length === 0) {
        return res.status(404).json({ message: 'Lesson not found' });
      }

      const result = await pool.query(
        `SELECT
           u.id AS student_id,
           u.full_name,
           g.value
         FROM users u
         LEFT JOIN grades g
           ON g.student_id = u.id AND g.lesson_id = $1
         WHERE u.role = 'student' AND u.group_id = $2
         ORDER BY u.full_name`,
        [lessonId, lesson.rows[0].group_id]
      );

      res.json({ students: result.rows });
    } catch (error) {
      console.error('Error fetching lesson grades:', error);
      res.status(500).json({ message: 'Failed to fetch lesson grades' });
    }
  }
);


router.put(
  '/lessons/:lessonId/students/:studentId',
  authenticateToken,
  authorizeRole('teacher'),
  async (req, res) => {
    try {
      const lessonId = parseId(req.params.lessonId);
      const studentId = parseId(req.params.studentId);
      const value = Number(req.body.value);

      if (!lessonId || !studentId) {
        return res.status(400).json({ message: 'Invalid lesson or student ID' });
      }

      if (
        !Number.isInteger(value) ||
        value < MIN_GRADE ||
        value > MAX_GRADE
      ) {
        return res.status(400).json({
          message: `Grade must be a whole number from ${MIN_GRADE} to ${MAX_GRADE}`,
        });
      }

      const lesson = await pool.query(
        `SELECT
           group_id,
           subject,
           starts_at <= CURRENT_TIMESTAMP AS has_started
         FROM lessons
         WHERE id = $1 AND teacher_id = $2`,
        [lessonId, req.user.userId]
      );

      if (lesson.rows.length === 0) {
        return res.status(404).json({ message: 'Lesson not found' });
      }

      if (!lesson.rows[0].has_started) {
        return res.status(409).json({
          message: 'Grades can only be given after the lesson has started',
        });
      }

      const student = await pool.query(
        `SELECT id FROM users
         WHERE id = $1 AND role = 'student' AND group_id = $2`,
        [studentId, lesson.rows[0].group_id]
      );

      if (student.rows.length === 0) {
        return res.status(400).json({
          message: 'This student does not belong to the lesson group',
        });
      }

     const result = await pool.query(
  `INSERT INTO grades (lesson_id, student_id, graded_by, value)
   VALUES ($1, $2, $3, $4)
   ON CONFLICT (lesson_id, student_id)
   DO UPDATE SET
     value = EXCLUDED.value,
     graded_by = EXCLUDED.graded_by,
     updated_at = CURRENT_TIMESTAMP
   WHERE grades.value IS DISTINCT FROM EXCLUDED.value
   RETURNING id, value, (xmax = 0) AS is_new`,
  [lessonId, studentId, req.user.userId, value]
);

// Get notification
let savedGrade;

if (result.rows.length > 0) {
  savedGrade = {
    id: result.rows[0].id,
    value: result.rows[0].value,
  };

  const isNewGrade = result.rows[0].is_new;

  try {
    await pool.query(
      `INSERT INTO notifications (user_id, title, message, type)
       VALUES ($1, $2, $3, $4)`,
      [
        studentId,
        isNewGrade ? 'New grade received' : 'Grade updated',
        `Your grade in ${lesson.rows[0].subject} is now ${value}.`,
        'grade',
      ]
    );
  } catch (notificationError) {
    console.error('Failed to create grade notification:', notificationError);
  }
} else {
  const existingGrade = await pool.query(
    `SELECT id, value
     FROM grades
     WHERE lesson_id = $1 AND student_id = $2`,
    [lessonId, studentId]
  );

  savedGrade = existingGrade.rows[0];
}

      try {
        await evaluateAchievements(studentId);
      } catch (achievementError) {
        console.error('Achievement check error:', achievementError.message);
      }

      res.json({
        message: 'Grade saved successfully',
         grade: savedGrade,
      });
    } catch (error) {
      console.error('Error saving grade:', error);
      res.status(500).json({ message: 'Failed to save grade' });
    }
  }
);


router.get(
  '/students/:studentId',
  authenticateToken,
  authorizeRole('manager'),
  async (req, res) => {
    try {
      const studentId = parseId(req.params.studentId);
      const period = req.query.period || 'all';

      if (!studentId) {
        return res.status(400).json({ message: 'Invalid student ID' });
      }

      if (!Object.hasOwn(PERIOD_CONDITIONS, period)) {
        return res.status(400).json({ message: 'Invalid period' });
      }

      const student = await pool.query(
        `SELECT u.id, u.full_name, g.name AS group_name
         FROM users u
         LEFT JOIN groups g ON g.id = u.group_id
         WHERE u.id = $1 AND u.role = 'student'`,
        [studentId]
      );

      if (student.rows.length === 0) {
        return res.status(404).json({ message: 'Student not found' });
      }

      const data = await getStudentGrades(studentId, period);

      res.json({ student: student.rows[0], ...data });
    } catch (error) {
      console.error('Error fetching student grades:', error);
      res.status(500).json({ message: 'Failed to fetch grades' });
    }
  }
);


router.get(
  '/me',
  authenticateToken,
  authorizeRole('student'),
  async (req, res) => {
    try {
      const period = req.query.period || 'all';

      if (!Object.hasOwn(PERIOD_CONDITIONS, period)) {
        return res.status(400).json({ message: 'Invalid period' });
      }

      const data = await getStudentGrades(req.user.userId, period);

      res.json(data);
    } catch (error) {
      console.error('Error fetching own grades:', error);
      res.status(500).json({ message: 'Failed to fetch grades' });
    }
  }
);


module.exports = router;
