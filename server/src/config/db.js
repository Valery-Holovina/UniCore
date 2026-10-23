
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

module.exports = pool;


// CREATE TABLE users (
//     id SERIAL PRIMARY KEY,
//     full_name VARCHAR(100) NOT NULL,
//     email VARCHAR(255) UNIQUE NOT NULL,
//     password_hash TEXT NOT NULL,
//     role VARCHAR(20) NOT NULL
//         CHECK (role IN ('student', 'teacher', 'manager')),
//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// );

// SELECT * FROM users;

// INSERT INTO users (full_name, email, password_hash, role)
// VALUES ('Test Student', 'student@example.com', 'temporary_test_hash', 'student');