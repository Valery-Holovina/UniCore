
const express = require('express');
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorizeRole');

const router = express.Router();

// Get all users — managers only
router.get(
  '/users',
  authenticateToken,
  authorizeRole('manager'),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT id, full_name, email, role, created_at
         FROM users
         ORDER BY id`
      );

      res.json({ users: result.rows });
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ message: 'Failed to fetch users' });
    }
  }
);


// change roles - manager only
router.patch(
  '/users/:id/role',
  authenticateToken,
  authorizeRole('manager'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { role } = req.body;

      const allowedRoles = ['student', 'teacher', 'manager'];

      if (!Number.isInteger(Number(id)) || Number(id) < 1) {
        return res.status(400).json({
          message: 'Invalid user ID',
        });
      }

      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          message: 'Invalid role',
        });
      }

      const result = await pool.query(
        `UPDATE users
         SET role = $1
         WHERE id = $2
         RETURNING id, full_name, email, role, created_at`,
        [role, Number(id)]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          message: 'User not found',
        });
      }

      res.json({
        message: 'User role updated successfully',
        user: result.rows[0],
      });
    } catch (error) {
      console.error('Error updating user role:', error);
      res.status(500).json({
        message: 'Failed to update user role',
      });
    }
  }
);


// create users
router.post(
  '/users',
  authenticateToken,
  authorizeRole('manager'),
  async (req, res) => {
    try {
      const { full_name, email, password, role } = req.body;

      if (!full_name || !email || !password || !role) {
        return res.status(400).json({
          message: 'All fields are required',
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          message: 'Password must be at least 8 characters long',
        });
      }

      if (!['student', 'teacher'].includes(role)) {
        return res.status(400).json({
          message: 'Role must be student or teacher',
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await pool.query(
        'SELECT id FROM users WHERE email = $1',
        [normalizedEmail]
      );

      if (existingUser.rows.length > 0) {
        return res.status(409).json({
          message: 'Email is already registered',
        });
      }

      const bcrypt = require('bcryptjs');
      const passwordHash = await bcrypt.hash(password, 12);

      const result = await pool.query(
        `INSERT INTO users (full_name, email, password_hash, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, full_name, email, role, created_at`,
        [full_name.trim(), normalizedEmail, passwordHash, role]
      );

      res.status(201).json({
        message: 'User created successfully',
        user: result.rows[0],
      });
    } catch (error) {
      console.error('Error creating user:', error);

      if (error.code === '23505') {
        return res.status(409).json({
          message: 'Email is already registered',
        });
      }

      res.status(500).json({
        message: 'Failed to create user',
      });
    }
  }
);


// delete user
router.delete(
  '/users/:id',
  authenticateToken,
  authorizeRole('manager'),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
          message: 'Invalid user ID',
        });
      }

      // Prevent a manager from deleting their own account
      if (id === req.user.userId) {
        return res.status(400).json({
          message: 'You cannot delete your own account',
        });
      }

      const result = await pool.query(
        `DELETE FROM users
         WHERE id = $1
         RETURNING id, full_name, email, role`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          message: 'User not found',
        });
      }

      res.json({
        message: 'User deleted successfully',
        user: result.rows[0],
      });
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({
        message: 'Failed to delete user',
      });
    }
  }
);



module.exports = router;
