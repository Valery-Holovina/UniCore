const express = require('express');
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorizeRole');

const router = express.Router();

router.get(
  '/',
  authenticateToken,
  authorizeRole('manager'),
  async (req, res) => {
    try {
      const result = await pool.query(
        'SELECT id, name FROM groups ORDER BY name'
      );

      res.json({ groups: result.rows });
    } catch (error) {
      console.error('Error fetching groups:', error);
      res.status(500).json({ message: 'Failed to fetch groups' });
    }
  }
);

module.exports = router;