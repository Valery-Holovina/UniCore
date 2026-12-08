
# UniCore – University Management Platform

UniCore is a full-stack university management platform designed to centralize academic information, communication, and administrative activities in one application. It provides different functionality for students, teachers, and managers through role-based access control.

## Features

### 1. Dashboard
- Role-specific dashboards.
- Centralized overview of relevant university information.
- Navigation based on user permissions.

### 2. Announcements
- View university announcements.
- Manager announcement management.
- Backend and database integration.

### 3. Timetable
- Dedicated timetable section.
- Lesson scheduling information.
- Integration with lesson-related data.

### 4. Course Materials
- Dedicated section for educational resources.
- Course-related learning materials.

### 5. Grades
- Student academic results.
- Database support for grade information.

### 6. Achievements
- Dedicated achievements section.
- Student achievement records.

### 7. Notifications
- User-specific notifications.
- Notification fetching through the backend.
- Read/unread notification status.

### 8. Q&A
- Dedicated question-and-answer section for academic communication.

### 9. User Profile
- Personal profile section.
- Account-related information.

### 10. User Management
- Administrative user overview.
- View registered users.
- Change user roles.
- Delete user accounts.
- Role-based administrative permissions.

## User Roles

UniCore supports three user roles:

| Role | Description |
|---|---|
| Student | Access to academic information, grades, timetable, course materials, achievements, announcements, and notifications. |
| Teacher | Access to teaching-related functionality and university communication. |
| Manager | Administrative access, including user and announcement management. |

Each role has its own dashboard, navigation, and access permissions.

## Authentication and Security

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- One-hour JWT expiration.
- Protected API endpoints.
- Role-based authorization.
- Persistent sessions using localStorage.
- Automatic session restoration after page refresh.
- Protected frontend routes.


### Invitation-Based Registration

- Registration requires a valid invitation token.
- Backend invitation validation.
- Invitation expiration checks.
- Preassigned name and email displayed as read-only fields.
- Minimum password length of eight characters.
- Used invitations are removed after successful registration.
- Public registration without an invitation is restricted.

## Technology Stack

### Frontend
- React
- Vite
- Redux Toolkit
- React Router
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- REST API
- PostgreSQL 
- bcrypt
- JSON Web Tokens (JWT)
- Nodemailer

### Database and Cloud Services
- PostgreSQL
- Neon
- pgAdmin

### Development Tools
- Git
- GitHub
- Visual Studio Code
- npm

## Project Architecture

The application follows a client-server architecture.

**Frontend:** React application responsible for the user interface, navigation, state management, and communication with the backend.

**Backend:** Node.js and Express application responsible for API endpoints, authentication, authorization, business logic, and database operations.

**Database:** PostgreSQL database hosted on Neon, storing application users, academic information, announcements, notifications, and other platform data.

## Database Structure

The PostgreSQL database contains the following main tables:

| Table | Purpose |
|---|---|
| users | User accounts, credentials, and roles |
| announcements | University announcements |
| notifications | User notifications and read status |
| grades | Student academic results |
| achievements | Student achievements |
| groups | Academic groups |
| lessons | Lesson information and scheduling |
| invitations | Registration invitations and tokens |

The backend communicates with PostgreSQL using the `pg` library.

## Neon Integration

Neon is used to host the PostgreSQL database in the cloud.

- Dedicated UniCore Neon project.
- Production database branch.
- Shared cloud database for collaborative development.
- Environment-based database configuration.
- Backend connection to the hosted PostgreSQL instance.

This allows developers to work with a common database while running their applications locally.

## Email Integration

Email functionality is being integrated into the backend using Nodemailer.

- Gmail SMTP configuration.
- Google App Password authentication.
- Environment variables for email credentials.
- Backend email configuration.


## Environment Configuration

The project uses environment variables to store configuration and sensitive credentials.

Backend configuration includes:

- Server port.
- PostgreSQL connection string.
- JWT secret.
- Email account configuration.
- Email application password.

Frontend configuration includes the backend API URL.

Sensitive environment files should not be committed to GitHub.

## Installation and Setup

### Prerequisites

- Node.js and npm.
- Git.
- Access to a PostgreSQL database or Neon project.

### 1. Clone the Repository

```bash
git clone <repository-url>
cd UniCore
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

Navigate to the backend directory and install its dependencies:

```bash
cd server
npm install
```

### 4. Configure Environment Variables

Create the required `.env` files for the frontend and backend.

Configure the database connection, JWT secret, email credentials, and API URL according to the project configuration.

### 5. Start the Backend

From the backend directory:

```bash
npm run dev
```

### 6. Start the Frontend

From the frontend directory:

```bash
npm run dev
```

The frontend and backend run as separate development processes.

## Development and Collaboration

Git and GitHub are used for source-code version control and collaboration.

Neon provides shared cloud database access, allowing the development team to work with the same database independently of their local environments.

## Project Goal

The goal of UniCore is to provide a centralized digital environment for university management, improving access to academic information and communication between students, teachers, and administrative staff.

---

**UniCore – One platform for university life.**
