# USAP Project Report

**Project:** Unified Student Academic Platform (USAP)  
**Version:** 0.1.0  
**Date:** July 24, 2026  

## Overview

USAP is a web application that merges three academic tools into a single platform:
1. **File Storage** - Google Drive-like file management with versioning
2. **Classroom Management** - Google Classroom-like class/assignment system
3. **ERP Module** - Student profiles, attendance, grades, and transcripts

Supports three user roles: Student, Teacher, and Admin with role-specific dashboards.

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite 6, TypeScript |
| Styling | Tailwind CSS 3 |
| Backend | Node.js, Express 4, TypeScript |
| Database | MySQL 8.4 (Prisma ORM 6) |
| Auth | JWT (access + refresh tokens) |
| Validation | Zod |
| Testing | Vitest, Supertest |
| Monorepo | npm workspaces |

## Architecture

### Backend (apps/server/)
- Modular architecture: `routes → controller → service → types`
- JWT authentication with role-based authorization middleware
- StorageProvider abstraction (currently local disk, S3-swappable)
- Automatic file versioning on re-upload
- Soft-delete with recycle bin functionality

### Frontend (apps/web/)
- Role-based routing (student/teacher/admin dashboards)
- API client with automatic token refresh
- Persistent sidebar layout (Files, Trash, Classes, ERP)
- Custom design system: indigo (#2E2A6B), paper (#FAF9F6), amber (#E8A33D)

## Database Schema (12 Models)

- User, Profile, File, FileVersion, Folder
- Class, Enrollment, Assignment, Submission
- Attendance, GradeRecord

## API Endpoints

```
Auth:       POST /api/auth/register, /login, /refresh
Files:      CRUD + /versions, /trash
Folders:    CRUD + tree structure
Classes:    CRUD + /join (6-char codes)
Assignments: Nested under classes
Submissions: Nested under assignments
Attendance:  Nested under classes
Grades:      GET /api/grades/:studentId
```

## Key Features

1. **Modular Backend** - Consistent patterns across all domains
2. **Storage Abstraction** - Easy to swap storage backends
3. **Auto Versioning** - Files versioned on same-name uploads
4. **Soft Delete** - Recycle bin with restore/permanent delete
5. **Public Sharing** - Folder visibility (public/private)
6. **JWT Auto-Refresh** - Seamless token renewal
7. **Role-Based Access** - Middleware enforces permissions
8. **Cross-Module Integration** - Files, classes, submissions interconnected

## Development Status

- **Git History:** 4 commits
- **Completed:** ~10/16 planned tasks
- **Core Features:** All backend modules implemented, frontend dashboards functional
- **Testing:** API and frontend tests exist
- **Database:** Local MySQL 8.4 with migrations

## Next Steps

- Complete remaining 6 tasks from BUILD_PLAN.md
- Enhance UI/UX polish
- Add more comprehensive tests
- Consider production deployment setup