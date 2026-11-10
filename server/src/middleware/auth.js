
const jwt = require('jsonwebtoken');
const db = require('../config/db');

async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Authentication token required',
    });
  }

  const token = authHeader.slice(7);

  try {
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is missing');

      return res.status(500).json({
        message: 'Server configuration error',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (
      !decoded.userId ||
      !Number.isInteger(decoded.tokenVersion)
    ) {
      return res.status(401).json({
        message: 'Invalid or expired token',
      });
    }

    const result = await db.query(
      `SELECT id, role, token_version
       FROM users
       WHERE id = $1`,
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: 'User account no longer exists',
      });
    }

    const currentUser = result.rows[0];

    if (decoded.tokenVersion !== currentUser.token_version) {
      return res.status(401).json({
        message: 'Your session has expired. Please log in again.',
      });
    }

    req.user = {
      userId: currentUser.id,
      role: currentUser.role,
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' ||
        error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Invalid or expired token',
      });
    }

    console.error('Authentication error:', error.message);

    return res.status(500).json({
      message: 'Authentication service error',
    });
  }
}

module.exports = authenticateToken;

