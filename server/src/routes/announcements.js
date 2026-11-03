const express = require('express');
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorizeRole');

const router = express.Router();

const validRoles = ['all', 'student', 'teacher', 'manager'];

// GET announcements relevant to the logged-in user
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
       WHERE $1 = 'manager'
          OR a.target_role = 'all'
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

// CREATE announcement and automatically notify recipients
router.post(
  '/',
  authenticateToken,
  authorizeRole('manager'),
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

      if (!validRoles.includes(target_role)) {
        return res.status(400).json({
          message: 'Invalid target role',
        });
      }

      const creatorId = req.user.id ?? req.user.userId;

      if (!creatorId) {
        return res.status(401).json({
          message: 'User ID missing from authentication token',
        });
      }

      const result = await pool.query(
        `WITH new_announcement AS (
           INSERT INTO public.announcements
             (title, content, created_by, target_role)
           VALUES ($1, $2, $3, $4)
           RETURNING id, title, content, created_by, target_role, created_at
         ),
         new_notifications AS (
           INSERT INTO public.notifications
             (user_id, announcement_id, title, message, type)
           SELECT
             u.id,
             a.id,
             LEFT(a.title, 150),
             a.content,
             'announcement'
           FROM public.users u
           CROSS JOIN new_announcement a
           WHERE a.target_role = 'all'
              OR u.role = a.target_role
           RETURNING id
         )
         SELECT
           a.*,
           (SELECT COUNT(*) FROM new_notifications)::integer
             AS notifications_created
         FROM new_announcement a`,
        [title.trim(), content.trim(), creatorId, target_role]
      );

      res.status(201).json({
        message: 'Announcement created successfully',
        announcement: result.rows[0],
        notificationsCreated: result.rows[0].notifications_created,
      });
    } catch (error) {
      console.error('Error creating announcement:', error);

      res.status(500).json({
        message: 'Failed to create announcement',
      });
    }
  }
);

// EDIT announcement
router.patch(
  '/:id',
  authenticateToken,
  authorizeRole('manager'),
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

      if (!validRoles.includes(target_role)) {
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

// DELETE ALL announcements — managers only
// Keep this route BEFORE DELETE /:id.
router.delete(
  '/all',
  authenticateToken,
  authorizeRole('manager'),
  async (req, res) => {
    try {
      const result = await pool.query(
        `DELETE FROM public.announcements
         RETURNING id`
      );

      res.json({
        message: 'All announcements deleted successfully',
        deletedCount: result.rowCount,
      });
    } catch (error) {
      console.error('Error deleting all announcements:', error);

      res.status(500).json({
        message: 'Failed to delete all announcements',
      });
    }
  }
);

// DELETE one announcement
router.delete(
  '/:id',
  authenticateToken,
  authorizeRole('manager'),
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