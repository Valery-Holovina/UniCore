
const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../config/db');
const jwt = require('jsonwebtoken');
const authenticateToken = require('../middleware/auth');
const sendEmail = require('../config/email');
const {
  recordLogin,
  evaluateAchievements,
} = require('../services/achievements');

const router = express.Router();

// Check the invitation
router.get('/invitation', async (req, res) => {
  try {
    const { token } = req.query;

    if (
      typeof token !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return res.status(400).json({
        message: 'Invalid invitation link',
      });
    }

    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const result = await db.query(
      `SELECT full_name, email, role, expires_at
       FROM invitations
       WHERE token_hash = $1
         AND expires_at > CURRENT_TIMESTAMP`,
      [tokenHash]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'This invitation is invalid or has expired',
      });
    }

    return res.json({
      invitation: result.rows[0],
    });
  } catch (error) {
    console.error('Invitation validation error:', error.message);

    return res.status(500).json({
      message: 'Could not validate invitation',
    });
  }
});

// Register with invitation
router.post('/register', async (req, res) => {
  let client;

  try {
    const { full_name, email, password, token } = req.body;

    if (
      typeof full_name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      typeof token !== 'string' ||
      !full_name.trim() ||
      !email.trim() ||
      !password ||
      !token
    ) {
      return res.status(400).json({
        message: 'All fields and a valid invitation token are required',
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

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters',
      });
    }

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        message: 'Invalid or expired invitation',
      });
    }

    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    client = await db.connect();
    await client.query('BEGIN');

    // Invitation cannot be used twice
    const invitationResult = await client.query(
      `SELECT id, full_name, email, role
       FROM invitations
       WHERE token_hash = $1
         AND expires_at > CURRENT_TIMESTAMP
       FOR UPDATE`,
      [tokenHash]
    );

    if (invitationResult.rows.length === 0) {
      await client.query('ROLLBACK');

      return res.status(400).json({
        message: 'This invitation is invalid, expired, or already used',
      });
    }

    const invitation = invitationResult.rows[0];

    
    const existingUser = await client.query(
      'SELECT id FROM users WHERE email = $1',
      [invitation.email]
    );

    if (existingUser.rows.length > 0) {
      await client.query('ROLLBACK');

      return res.status(409).json({
        message: 'An account with this email already exists',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await client.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, email, role, created_at`,
      [
        invitation.full_name,
        invitation.email,
        passwordHash,
        invitation.role,
      ]
    );


    await client.query(
      'DELETE FROM invitations WHERE id = $1',
      [invitation.id]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      message: 'Registration successful',
      user: result.rows[0],
    });

  } catch (error) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
    }

    if (error.code === '23505') {
      return res.status(409).json({
        message: 'An account with this email already exists',
      });
    }

    console.error('Registration error:', error.message);

    return res.status(500).json({
      message: 'Registration failed',
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});


// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await db.query(
      `SELECT id, full_name, email, password_hash, role, token_version
       FROM users
       WHERE email = $1`,
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const user = result.rows[0];

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is missing');

      return res.status(500).json({
        message: 'Server configuration error',
      });
    }

    if (user.role === 'student') {
      try {
        await recordLogin(user.id);
        await evaluateAchievements(user.id);
      } catch (achievementError) {
        console.error('Achievement check error:', achievementError.message);
      }
    }

   const token = jwt.sign(
  {
    userId: user.id,
    role: user.role,
    tokenVersion: user.token_version,
  },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error('Login error:', error.message);

    return res.status(500).json({
      message: 'Login failed',
    });
  }
});


// Request a password reset email
router.post('/forgot-password', async (req, res) => {
  const genericMessage =
    'If an account with that email exists, password reset instructions have been sent.';

  try {
    const { email } = req.body;

    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        message: 'Please enter your email address',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        message: 'Please enter a valid email address',
      });
    }

    const result = await db.query(
      'SELECT id, email FROM users WHERE email = $1',
      [normalizedEmail]
    );


    if (result.rows.length === 0) {
      return res.json({ message: genericMessage });
    }

    const user = result.rows[0];

    
    const resetToken = crypto.randomBytes(32).toString('hex');

  
    const tokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Token expires after 30 minutes
    await db.query(
      `INSERT INTO password_reset_tokens
        (user_id, token_hash, expires_at)
       VALUES ($1, $2, CURRENT_TIMESTAMP + INTERVAL '30 minutes')
       ON CONFLICT (user_id)
       DO UPDATE SET
         token_hash = EXCLUDED.token_hash,
         expires_at = EXCLUDED.expires_at,
         created_at = CURRENT_TIMESTAMP`,
      [user.id, tokenHash]
    );

    const resetUrl =
      `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset your UniCore password',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
            <h2>Password reset request</h2>

            <p>We received a request to reset your UniCore password.</p>

            <p>
              Click the button below to choose a new password.
              This link expires in 30 minutes.
            </p>

            <a
              href="${resetUrl}"
              style="
                display: inline-block;
                padding: 12px 24px;
                background-color: #713b91;
                color: white;
                text-decoration: none;
                border-radius: 6px;
              "
            >
              Reset password
            </a>

            <p>
              If you did not request this change, you can ignore this email.
            </p>
          </div>
        `,
      });
    } catch (emailError) {
      console.error('Password reset email error:', emailError.message);

      await db.query(
        `DELETE FROM password_reset_tokens
         WHERE user_id = $1 AND token_hash = $2`,
        [user.id, tokenHash]
      );
    }

    return res.json({ message: genericMessage });

  } catch (error) {
    console.error('Forgot password error:', error.message);

    return res.status(500).json({
      message: 'Could not process your request. Please try again later.',
    });
  }
});


// Reset password using the email token
router.post('/reset-password', async (req, res) => {
  let client;

  try {
    const { token, password } = req.body;

    if (
      typeof token !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(token) ||
      typeof password !== 'string' ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: 'Invalid or expired reset link, or password is too short',
      });
    }

    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    client = await db.connect();
    await client.query('BEGIN');

    const tokenResult = await client.query(
      `SELECT user_id
       FROM password_reset_tokens
       WHERE token_hash = $1
         AND expires_at > CURRENT_TIMESTAMP
       FOR UPDATE`,
      [tokenHash]
    );

    if (tokenResult.rows.length === 0) {
      await client.query('ROLLBACK');

      return res.status(400).json({
        message: 'This reset link is invalid or has expired',
      });
    }

    const userId = tokenResult.rows[0].user_id;

    const passwordHash = await bcrypt.hash(password, 12);

    await client.query(
  `UPDATE users
   SET password_hash = $1,
       token_version = token_version + 1
   WHERE id = $2`,
  [passwordHash, userId]
);

    await client.query(
      'DELETE FROM password_reset_tokens WHERE user_id = $1',
      [userId]
    );

    await client.query('COMMIT');

    return res.json({
      message: 'Your password has been reset successfully. You can now sign in.',
    });

  } catch (error) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
    }

    console.error('Password reset error:', error.message);

    return res.status(500).json({
      message: 'Could not reset your password. Please try again.',
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});


// Get the currently signed-in user's profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, full_name, email, role, created_at
       FROM users
       WHERE id = $1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    return res.json({
      user: result.rows[0],
    });

  } catch (error) {
    console.error('Get current user error:', error.message);

    return res.status(500).json({
      message: 'Failed to retrieve user',
    });
  }
});
// Update the signed-in user's profile
router.put('/me', authenticateToken, async (req, res) => {
  try {
    const { full_name } = req.body;

    if (
      typeof full_name !== 'string' ||
      !full_name.trim()
    ) {
      return res.status(400).json({
        message: 'Name is required',
      });
    }

    const normalizedName = full_name.trim();

    if (normalizedName.length > 100) {
      return res.status(400).json({
        message: 'Name must be 100 characters or fewer',
      });
    }


    const result = await db.query(
      `UPDATE users
       SET full_name = $1
       WHERE id = $2
       RETURNING id, full_name, email, role, created_at`,
      [normalizedName, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    return res.json({
      message: 'Profile updated successfully',
      user: result.rows[0],
    });

  } catch (error) {
    console.error('Profile update error:', error.message);

    return res.status(500).json({
      message: 'Failed to update profile',
    });
  }
});

// Logout and invalidate all active sessions
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    await db.query(
      `UPDATE users
       SET token_version = token_version + 1
       WHERE id = $1`,
      [req.user.userId]
    );

    return res.json({
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error.message);

    return res.status(500).json({
      message: 'Could not log out',
    });
  }
});


module.exports = router;

