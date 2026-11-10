
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authenticateToken = require('../middleware/auth');
const { evaluateAchievements } = require('../services/achievements');

// Get notifications for the logged-in user
router.get('/', authenticateToken, async (req, res) => {
  try {
    
    const userId = req.user.id ?? req.user.userId;

    if (!userId) {
      return res.status(401).json({
        message: 'User ID missing from authentication token',
        decodedUser: req.user,
      });
    }

    const result = await db.query(
      `SELECT id, title, message, type, is_read, created_at
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );

    res.json({ notifications: result.rows });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      message: 'Server error fetching notifications',
    });
  }
});

// Mark notification as read
router.patch('/:id/read', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id ?? req.user.userId;
    const notificationId = req.params.id;

    if (!userId) {
      return res.status(401).json({
        message: 'User ID missing from authentication token',
      });
    }

    const result = await db.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = $1 AND user_id = $2
       RETURNING id, title, message, type, is_read, created_at`,
      [notificationId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Notification not found',
      });
    }

    if (req.user.role === 'student') {
      try {
        await evaluateAchievements(userId);
      } catch (achievementError) {
        console.error('Achievement check error:', achievementError.message);
      }
    }

    res.json({ notification: result.rows[0] });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      message: 'Server error updating notification',
    });
  }
});

module.exports = router;
