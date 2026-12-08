const express = require('express');
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorizeRole');

const router = express.Router();

const MATERIAL_TYPES = ['link', 'document', 'video', 'presentation', 'other'];

const MATERIAL_SELECT = `
  SELECT
    m.id,
    m.group_id,
    m.subject,
    m.created_by,
    u.full_name AS created_by_name,
    m.title,
    m.description,
    m.material_type,
    m.url,
    m.created_at,
    m.updated_at
  FROM course_materials m
  JOIN users u ON u.id = m.created_by
`;

function normalizeUrl(url) {
  const trimmed = String(url).trim();

  if (!trimmed || trimmed.length > 2000) {
    return null;
  }

  let parsed;

  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  return trimmed;
}

function validateMaterialBody(body, { requireSubject = false } = {}) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description =
    typeof body.description === 'string' ? body.description.trim() : '';
  const materialType =
    typeof body.materialType === 'string' ? body.materialType.trim() : '';
  const url = normalizeUrl(body.url);
  const subject =
    typeof body.subject === 'string' ? body.subject.trim() : '';

  if (!title) {
    return { error: 'Title is required' };
  }

  if (title.length > 200) {
    return { error: 'Title must be 200 characters or fewer' };
  }

  if (description.length > 2000) {
    return { error: 'Description must be 2000 characters or fewer' };
  }

  if (requireSubject && !subject) {
    return { error: 'Subject is required' };
  }

  if (subject.length > 100) {
    return { error: 'Subject must be 100 characters or fewer' };
  }

  if (!MATERIAL_TYPES.includes(materialType)) {
    return {
      error: `Material type must be one of: ${MATERIAL_TYPES.join(', ')}`,
    };
  }

  if (!url) {
    return {
      error: 'URL must be a valid http or https link of 2000 characters or fewer',
    };
  }

  return {
    value: {
      title,
      description: description || null,
      materialType,
      url,
      subject,
    },
  };
}

async function getStudentGroupId(userId) {
  const result = await pool.query(
    'SELECT group_id FROM users WHERE id = $1',
    [userId]
  );

  return result.rows[0]?.group_id || null;
}

router.get('/', authenticateToken, async (req, res) => {
  try {
    const conditions = [];
    const params = [];

    if (req.user.role === 'student') {
      const groupId = await getStudentGroupId(req.user.userId);

      if (!groupId) {
        return res.json({ courses: [] });
      }

      params.push(groupId);
      conditions.push(`l.group_id = $${params.length}`);
    } else if (req.user.role === 'teacher') {
      params.push(req.user.userId);
      conditions.push(`l.teacher_id = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT
         l.group_id,
         g.name AS group_name,
         l.subject,
         string_agg(DISTINCT u.full_name, ', ' ORDER BY u.full_name)
           AS teacher_names,
         (
           SELECT COUNT(*)::int
           FROM course_materials m
           WHERE m.group_id = l.group_id AND m.subject = l.subject
         ) AS materials_count
       FROM lessons l
       JOIN groups g ON g.id = l.group_id
       JOIN users u ON u.id = l.teacher_id
       ${where}
       GROUP BY l.group_id, g.name, l.subject
       ORDER BY g.name, l.subject`,
      params
    );

    res.json({ courses: result.rows });
  } catch (error) {
    console.error('Error fetching courses:', error.message);
    res.status(500).json({ message: 'Failed to fetch courses' });
  }
});


router.get(
  '/materials',
  authenticateToken,
  async (req, res) => {
    try {
      const { groupId: groupIdParam, subject } = req.query;
      const groupId = Number(groupIdParam);

      if (
        !Number.isInteger(groupId) ||
        groupId < 1 ||
        typeof subject !== 'string' ||
        !subject.trim()
      ) {
        return res.status(400).json({
          message: 'Group and subject are required',
        });
      }

      if (subject.trim().length > 100) {
        return res.status(400).json({
          message: 'Subject must be 100 characters or fewer',
        });
      }

      const normalizedSubject = subject.trim();

      if (req.user.role === 'student') {
        const myGroupId = await getStudentGroupId(req.user.userId);

        if (!myGroupId || myGroupId !== groupId) {
          return res.status(403).json({
            message: 'You do not have access to this course',
          });
        }
      } else if (req.user.role === 'teacher') {
        const lesson = await pool.query(
          `SELECT id FROM lessons
           WHERE teacher_id = $1 AND group_id = $2 AND subject = $3`,
          [req.user.userId, groupId, normalizedSubject]
        );

        if (lesson.rows.length === 0) {
          return res.status(403).json({
            message: 'You do not have access to this course',
          });
        }
      }

      const result = await pool.query(
        `${MATERIAL_SELECT}
         WHERE m.group_id = $1 AND m.subject = $2
         ORDER BY m.created_at DESC`,
        [groupId, normalizedSubject]
      );

      res.json({ materials: result.rows });
    } catch (error) {
      console.error('Error fetching course materials:', error.message);
      res.status(500).json({ message: 'Failed to fetch course materials' });
    }
  }
);


router.post(
  '/materials',
  authenticateToken,
  authorizeRole('teacher'),
  async (req, res) => {
    try {
      const groupId = Number(req.body.groupId);

      if (!Number.isInteger(groupId) || groupId < 1) {
        return res.status(400).json({ message: 'Invalid group ID' });
      }

      const validation = validateMaterialBody(req.body, {
        requireSubject: true,
      });

      if (validation.error) {
        return res.status(400).json({ message: validation.error });
      }

      const { value } = validation;

      const lesson = await pool.query(
        `SELECT id FROM lessons
         WHERE teacher_id = $1 AND group_id = $2 AND subject = $3`,
        [req.user.userId, groupId, value.subject]
      );

      if (lesson.rows.length === 0) {
        return res.status(403).json({
          message: 'You can only add materials to your own courses',
        });
      }

      const result = await pool.query(
        `INSERT INTO course_materials
           (group_id, subject, created_by, title, description, material_type, url)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id`,
        [
          groupId,
          value.subject,
          req.user.userId,
          value.title,
          value.description,
          value.materialType,
          value.url,
        ]
      );

      res.status(201).json({
        message: 'Material added successfully',
        id: result.rows[0].id,
      });
    } catch (error) {
      console.error('Error creating material:', error.message);
      res.status(500).json({ message: 'Failed to add material' });
    }
  }
);


router.patch(
  '/materials/:id',
  authenticateToken,
  authorizeRole('teacher'),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ message: 'Invalid material ID' });
      }

      const validation = validateMaterialBody(req.body);

      if (validation.error) {
        return res.status(400).json({ message: validation.error });
      }

      const { value } = validation;

      const result = await pool.query(
        `UPDATE course_materials
         SET title = $1,
             description = $2,
             material_type = $3,
             url = $4,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $5 AND created_by = $6
         RETURNING id`,
        [
          value.title,
          value.description,
          value.materialType,
          value.url,
          id,
          req.user.userId,
        ]
      );

      if (result.rows.length === 0) {
        const existing = await pool.query(
          'SELECT id FROM course_materials WHERE id = $1',
          [id]
        );

        if (existing.rows.length === 0) {
          return res.status(404).json({ message: 'Material not found' });
        }

        return res.status(403).json({
          message: 'You can only edit materials you created',
        });
      }

      res.json({ message: 'Material updated successfully' });
    } catch (error) {
      console.error('Error updating material:', error.message);
      res.status(500).json({ message: 'Failed to update material' });
    }
  }
);


router.delete(
  '/materials/:id',
  authenticateToken,
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ message: 'Invalid material ID' });
      }

      if (
        req.user.role !== 'manager' &&
        req.user.role !== 'teacher'
      ) {
        return res.status(403).json({
          message: 'You do not have permission to delete materials',
        });
      }

      const material = await pool.query(
        'SELECT id FROM course_materials WHERE id = $1',
        [id]
      );

      if (material.rows.length === 0) {
        return res.status(404).json({ message: 'Material not found' });
      }

      if (req.user.role === 'teacher') {
        const author = await pool.query(
          'SELECT created_by FROM course_materials WHERE id = $1',
          [id]
        );

        if (author.rows[0].created_by !== req.user.userId) {
          return res.status(403).json({
            message: 'You can only delete materials you created',
          });
        }
      }

      await pool.query('DELETE FROM course_materials WHERE id = $1', [id]);

      res.json({ message: 'Material deleted successfully' });
    } catch (error) {
      console.error('Error deleting material:', error.message);
      res.status(500).json({ message: 'Failed to delete material' });
    }
  }
);


module.exports = router;
