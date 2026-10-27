
const express = require('express');
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// Get announcements relevant to the logged-in user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         a.id,
         a.title,
         a.content,
         a.target_role,
         a.created_at,
         a.updated_at,
         u.full_name AS created_by_name
       FROM public.announcements a
       JOIN public.users u ON u.id = a.created_by
       WHERE a.target_role = 'all'
          OR a.target_role = $1
       ORDER BY a.created_at DESC`,
      [req.user.role]
    );

    res.json({ announcements: result.rows });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({
      message: 'Failed to fetch announcements',
    });
  }
});



// managers can publish announcements
router.post(
  '/',
  authenticateToken,
  require('../middleware/authorizeRole')('manager'),
  async (req, res) => {
    try {
      const { title, content, target_role = 'all' } = req.body;

      if (
        typeof title !== 'string' ||
        !title.trim() ||
        typeof content !== 'string' ||
        !content.trim()
      ) {
        return res.status(400).json({
          message: 'Title and content are required',
        });
      }

      if (title.trim().length > 200) {
        return res.status(400).json({
          message: 'Title must be 200 characters or fewer',
        });
      }

      if (!['all', 'student', 'teacher', 'manager'].includes(target_role)) {
        return res.status(400).json({
          message: 'Invalid target role',
        });
      }

      const result = await pool.query(
        `INSERT INTO public.announcements
           (title, content, created_by, target_role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, title, content, created_by, target_role, created_at`,
        [title.trim(), content.trim(), req.user.userId, target_role]
      );

      res.status(201).json({
        message: 'Announcement created successfully',
        announcement: result.rows[0],
      });
    } catch (error) {
      console.error('Error creating announcement:', error);
      res.status(500).json({
        message: 'Failed to create announcement',
      });
    }
  }
);


//edit announcement
router.patch(
  '/:id',
  authenticateToken,
  require('../middleware/authorizeRole')('manager'),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { title, content, target_role } = req.body;

      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
          message: 'Invalid announcement ID',
        });
      }

      if (
        typeof title !== 'string' ||
        !title.trim() ||
        typeof content !== 'string' ||
        !content.trim()
      ) {
        return res.status(400).json({
          message: 'Title and content are required',
        });
      }

      if (title.trim().length > 200) {
        return res.status(400).json({
          message: 'Title must be 200 characters or fewer',
        });
      }

      if (!['all', 'student', 'teacher', 'manager'].includes(target_role)) {
        return res.status(400).json({
          message: 'Invalid target role',
        });
      }

      const result = await pool.query(
        `UPDATE public.announcements
         SET title = $1,
             content = $2,
             target_role = $3,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $4
         RETURNING id, title, content, target_role, created_at, updated_at`,
        [title.trim(), content.trim(), target_role, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          message: 'Announcement not found',
        });
      }

      res.json({
        message: 'Announcement updated successfully',
        announcement: result.rows[0],
      });
    } catch (error) {
      console.error('Error updating announcement:', error);
      res.status(500).json({
        message: 'Failed to update announcement',
      });
    }
  }
);


// delete
router.delete(
  '/:id',
  authenticateToken,
  require('../middleware/authorizeRole')('manager'),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
          message: 'Invalid announcement ID',
        });
      }

      const result = await pool.query(
        `DELETE FROM public.announcements
         WHERE id = $1
         RETURNING id, title`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          message: 'Announcement not found',
        });
      }

      res.json({
        message: 'Announcement deleted successfully',
        announcement: result.rows[0],
      });
    } catch (error) {
      console.error('Error deleting announcement:', error);
      res.status(500).json({
        message: 'Failed to delete announcement',
      });
    }
  }
);



module.exports = router;
