
const express = require('express');
const crypto = require('crypto');
const pool = require('../config/db');
const sendEmail = require('../config/email');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorizeRole');

const router = express.Router();


function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}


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
      console.error('Error fetching users:', error.message);
      res.status(500).json({ message: 'Failed to fetch users' });
    }
  }
);


// Change user roles — managers only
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
        return res.status(400).json({ message: 'Invalid user ID' });
      }

      if (Number(id) === req.user.userId) {
  return res.status(400).json({
    message: 'You cannot change your own role',
  });
}

      const result = await pool.query(
  `UPDATE users
   SET role = $1,
       token_version = token_version + 1
   WHERE id = $2
   RETURNING id, full_name, email, role, created_at`,
  [role, Number(id)]
);

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        message: 'User role updated successfully',
        user: result.rows[0],
      });
    } catch (error) {
      console.error('Error updating user role:', error.message);
      res.status(500).json({
        message: 'Failed to update user role',
      });
    }
  }
);


// Create and send a student invitation — managers only
router.post(
  '/invitations',
  authenticateToken,
  authorizeRole('manager'),
  async (req, res) => {
    try {
      const { full_name, email } = req.body;

      if (
        typeof full_name !== 'string' ||
        typeof email !== 'string' ||
        !full_name.trim() ||
        !email.trim()
      ) {
        return res.status(400).json({
          message: 'Student name and email are required',
        });
      }

      const normalizedName = full_name.trim();
      const normalizedEmail = email.trim().toLowerCase();

      if (normalizedName.length > 100) {
        return res.status(400).json({
          message: 'Name must be 100 characters or fewer',
        });
      }

      if (
        normalizedEmail.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
      ) {
        return res.status(400).json({
          message: 'Please enter a valid email address',
        });
      }

      
      const existingUser = await pool.query(
        'SELECT id FROM users WHERE email = $1',
        [normalizedEmail]
      );

      if (existingUser.rows.length > 0) {
        return res.status(409).json({
          message: 'An account with this email already exists',
        });
      }

      const invitationToken = crypto.randomBytes(32).toString('hex');

     
      const tokenHash = crypto
        .createHash('sha256')
        .update(invitationToken)
        .digest('hex');

      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

      
      await pool.query(
        `INSERT INTO invitations
           (full_name, email, role, token_hash, expires_at, created_by)
         VALUES ($1, $2, 'student', $3, $4, $5)
         ON CONFLICT (email)
         DO UPDATE SET
           full_name = EXCLUDED.full_name,
           role = 'student',
           token_hash = EXCLUDED.token_hash,
           expires_at = EXCLUDED.expires_at,
           created_by = EXCLUDED.created_by,
           created_at = CURRENT_TIMESTAMP`,
        [
          normalizedName,
          normalizedEmail,
          tokenHash,
          expiresAt,
          req.user.userId,
        ]
      );

      const clientUrl = (
        process.env.CLIENT_URL || 'http://localhost:5173'
      ).replace(/\/+$/, '');

      const invitationLink =
        `${clientUrl}/register?token=${invitationToken}`;

      const safeName = escapeHtml(normalizedName);

      try {
        await sendEmail({
          to: normalizedEmail,
          subject: 'Your invitation to UniCore',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 30px auto; padding: 30px; border: 1px solid #e8e3e7; border-radius: 12px; color: #302b35;">
              <h1 style="color: #762d4a;">Welcome to UniCore!</h1>

              <p>Hello ${safeName},</p>

              <p>You have been invited to create your student account on UniCore.</p>

              <p>Click the button below to choose your password and activate your account.</p>

              <a href="${invitationLink}"
                 style="display: inline-block; padding: 13px 24px; background-color: #762d4a; color: white; text-decoration: none; border-radius: 7px; font-weight: bold;">
                Create my account
              </a>

              <p style="margin-top: 25px; font-size: 14px; color: #756d78;">
                This invitation expires in 24 hours and can only be used once.
              </p>

              <p style="font-size: 13px; color: #827985;">
                If you did not expect this invitation, you can ignore this email.
              </p>

              <hr style="border: none; border-top: 1px solid #e8e3e7; margin: 25px 0;">

              <p style="font-size: 12px; color: #827985;">UniCore — Your university portal</p>
            </div>
          `,
        });
      } catch (emailError) {
        await pool.query(
          `DELETE FROM invitations
           WHERE email = $1 AND token_hash = $2`,
          [normalizedEmail, tokenHash]
        );

        throw emailError;
      }

      return res.status(201).json({
        message: 'Invitation sent successfully',
        invitation: {
          full_name: normalizedName,
          email: normalizedEmail,
          role: 'student',
          expires_at: expiresAt,
        },
      });
    } catch (error) {
      console.error('Error creating invitation:', error.message);

      return res.status(500).json({
        message: 'Failed to create and send invitation',
      });
    }
  }
);


// Delete user — managers only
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
      console.error('Error deleting user:', error.message);
      res.status(500).json({
        message: 'Failed to delete user',
      });
    }
  }
);


module.exports = router;
