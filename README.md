# TalentBridge – Job Recruitment Platform

A full-stack job recruitment platform built with the technologies from your course:

**Stack:** Node.js · Express · MySQL · Sequelize ORM · React.js · REST API · JWT Auth

---

## 📁 Project Structure

```
job-platform/
├── backend/               # Node.js + Express API
│   ├── config/
│   │   └── database.js    # Sequelize + MySQL connection
│   ├── models/
│   │   ├── User.js        # User model (jobseeker/employer/admin)
│   │   ├── Company.js     # Company model
│   │   ├── Job.js         # Job listings model
│   │   ├── Application.js # Job applications model
│   │   └── index.js       # Associations & exports
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   ├── applicationController.js
│   │   └── companyController.js
│   ├── middleware/
│   │   └── auth.js        # JWT protect + role authorize
│   ├── routes/
│   │   ├── auth.js
│   │   ├── jobs.js
│   │   ├── applications.js
│   │   └── companies.js
│   ├── server.js          # App entry point
│   ├── .env.example       # Environment variables template
│   └── package.json
│
└── frontend/              # React.js SPA
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── api.js          # Axios instance with auth interceptor
    │   ├── App.jsx         # Router + protected routes
    │   ├── index.css       # Global design system
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── JobCard.jsx
    │   └── pages/
    │       ├── Home.jsx       # Landing page with search
    │       ├── Jobs.jsx       # Job listings with filters
    │       ├── JobDetail.jsx  # Job page + Apply form
    │       ├── Login.jsx      # Login + Register pages
    │       ├── Dashboard.jsx  # Employer/Jobseeker dashboard
    │       ├── PostJob.jsx    # Employer: post a job
    │       ├── Profile.jsx    # User + Company settings
    │       ├── Companies.jsx  # Company listings
    │       └── CompanyDetail.jsx
    └── package.json
```

---

## 🚀 Setup & Running

### Prerequisites
- Node.js v18+
- MySQL 8+

### 1. Database Setup
```sql
CREATE DATABASE job_platform;
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials
npm install
npm run dev
# Server starts at http://localhost:5000
# Sequelize will auto-create tables on first run
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
# App opens at http://localhost:3000
```

---

## 🗄️ Database Schema

### Users
| Field | Type | Notes |
|-------|------|-------|
| id | INT PK | Auto-increment |
| name | VARCHAR(100) | Required |
| email | VARCHAR(150) | Unique |
| password | VARCHAR(255) | Bcrypt hashed |
| role | ENUM | jobseeker / employer / admin |
| phone, location, bio, skills | Various | Profile fields |

### Companies
| Field | Type | Notes |
|-------|------|-------|
| id | INT PK | |
| name | VARCHAR(150) | |
| industry, location, size, founded | Various | |
| ownerId | FK → users.id | |

### Jobs
| Field | Type | Notes |
|-------|------|-------|
| id | INT PK | |
| title, description, requirements | VARCHAR/TEXT | |
| type | ENUM | full-time, part-time, etc. |
| salaryMin, salaryMax | INT | |
| skills | JSON | Stored as TEXT |
| companyId | FK → companies.id | |
| postedById | FK → users.id | |

### Applications
| Field | Type | Notes |
|-------|------|-------|
| id | INT PK | |
| status | ENUM | pending → hired |
| coverLetter | TEXT | |
| jobId | FK → jobs.id | |
| applicantId | FK → users.id | Unique with jobId |

---

## 🌐 API Endpoints

### Auth
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | - | Register user |
| POST | /api/auth/login | - | Login |
| GET | /api/auth/me | JWT | Get current user |
| PUT | /api/auth/profile | JWT | Update profile |

### Jobs
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/jobs | - | List/search jobs |
| GET | /api/jobs/:id | - | Get job detail |
| POST | /api/jobs | employer | Post a job |
| PUT | /api/jobs/:id | employer | Edit job |
| DELETE | /api/jobs/:id | employer | Delete job |
| GET | /api/jobs/employer/my-jobs | employer | My posted jobs |

### Applications
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/applications/:jobId | jobseeker | Apply to job |
| GET | /api/applications/my | jobseeker | My applications |
| GET | /api/applications/job/:jobId | employer | Job's applicants |
| PUT | /api/applications/:id/status | employer | Update status |

### Companies
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/companies | - | List companies |
| GET | /api/companies/:id | - | Company detail |
| POST | /api/companies | employer | Create company |
| PUT | /api/companies/:id | employer | Update company |

---

## ✨ Features

- **JWT Authentication** with role-based access (jobseeker / employer / admin)
- **Job Search & Filtering** by keyword, location, type, category, experience, salary
- **One-click Apply** with cover letter support
- **Employer Dashboard** – post jobs, track applications, view stats
- **Jobseeker Dashboard** – track application status (pending → reviewed → hired)
- **Company Profiles** with public listings page
- **Application Pipeline** – pending, reviewing, shortlisted, interviewed, offered, hired, rejected
- **Responsive Design** – works on mobile, tablet, desktop
- **Sequelize ORM** with MySQL including model associations and hooks
- **Password Hashing** with bcryptjs
- **Pagination** on job listings

---

## 📚 Course Concepts Covered

| Lecture | Topic | Used In |
|---------|-------|---------|
| 1-10 | NodeJS Project | backend/server.js, Express app |
| 11-17 | GIT | Project is ready for `git init` |
| 18-21 | MySQL | Database schema, CREATE DATABASE |
| 22-25 | Sequelize ORM | All models, associations, sync |
| 26-30 | (Sockets – extend) | Can add real-time notifications |
| 31-35 | E-Commerce Project | Similar CRUD + auth patterns |
| 36-40 | (GraphQL – extend) | Can replace REST with GraphQL |
