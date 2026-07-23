# Build Plan: Unified Student Academic Platform (USAP)

> A single platform combining Google Drive-style file storage, Google Classroom-style
> assignment workflows, and ERP-style academic records for students, teachers, and admins.

---

## 1. Environment

| Tool | Version | Status |
|---|---|---|
| Node.js | v26.4.0 | Installed |
| npm | v11.17.0 | Installed |
| MySQL | 8.4.9 | Installed & Running |
| Docker | — | Not needed |

- **DATABASE_URL** = `mysql://root@localhost:3306/usap`
- **MySQL credentials**: root, no password
- **Monorepo**: npm workspaces
- **Dev experience**: Concurrent dev scripts (both apps in parallel from root)

---

## 2. Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React + Vite + TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | MySQL (via Prisma ORM) |
| File storage | Local disk via `multer`, behind `StorageProvider` interface |
| Auth | JWT (access + refresh), bcrypt |
| Validation | zod |
| Testing | Vitest (unit), Supertest (API integration) |

---

## 3. Repository Structure

```
usap/
├── package.json                # workspaces: apps/*
├── apps/
│   ├── server/
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   ├── users/
│   │   │   │   ├── files/
│   │   │   │   ├── classes/
│   │   │   │   ├── assignments/
│   │   │   │   ├── submissions/
│   │   │   │   ├── attendance/
│   │   │   │   └── grades/
│   │   │   ├── storage/        # StorageProvider interface + LocalStorageProvider
│   │   │   ├── middleware/     # auth, error handler, role guard
│   │   │   ├── prisma/         # schema.prisma, migrations
│   │   │   └── index.ts
│   │   └── package.json
│   └── web/
│       ├── src/
│       │   ├── pages/          # LoginPage, StudentDashboard, TeacherDashboard, AdminDashboard
│       │   ├── features/       # files/, classroom/, erp/ (components + api hooks per module)
│       │   ├── components/     # shared UI (Button, Table, Modal, FileCard, etc.)
│       │   ├── lib/            # api client, auth context
│       │   └── App.tsx
│       └── package.json
└── README.md
```

---

## 4. Data Model

```
User        (id, name, email, passwordHash, role[STUDENT|TEACHER|ADMIN], createdAt)
Profile     (userId, rollNumber, department, year, phone)
File        (id, ownerId, name, mimeType, size, storageKey, folderId, tags[], createdAt)
FileVersion (id, fileId, storageKey, versionNumber, createdAt)
Folder      (id, ownerId, name, parentId, subjectTag)
Class       (id, name, subject, teacherId, joinCode, createdAt)
Enrollment  (id, classId, studentId, joinedAt)
Assignment  (id, classId, title, description, dueDate, maxScore, attachmentFileId)
Submission  (id, assignmentId, studentId, fileId, submittedAt, grade, feedback, status)
Attendance  (id, classId, studentId, date, status[PRESENT|ABSENT|LATE])
GradeRecord (id, studentId, classId, term, marks, gpaPoint)
```

---

## 5. API Surface

```
POST   /api/auth/register            POST /api/auth/login       POST /api/auth/refresh
GET    /api/users/me

GET    /api/files            POST /api/files (upload)     GET /api/files/:id
PATCH  /api/files/:id        DELETE /api/files/:id         GET /api/files/:id/versions
GET    /api/folders          POST /api/folders

POST   /api/classes          GET /api/classes              POST /api/classes/:id/join
GET    /api/classes/:id/assignments
POST   /api/classes/:id/assignments          (TEACHER only)
POST   /api/assignments/:id/submit           (STUDENT — creates File + Submission)
PATCH  /api/submissions/:id/grade            (TEACHER only)

GET    /api/attendance/:classId
POST   /api/attendance/:classId              (TEACHER only, bulk mark)
GET    /api/grades/:studentId
```

---

## 6. MySQL Adaptations (vs PostgreSQL original)

| Area | Adaptation |
|---|---|
| Prisma datasource | `provider = "mysql"` |
| IDs | `@id @default(uuid())` |
| Enums | `String @db.VarChar(20)` with zod validation (avoids MySQL enum migration pain) |
| Soft-delete | `deletedAt DateTime?` (not boolean) |
| Docker Compose | Removed — MySQL already running locally |

---

## 7. Visual Design Tokens

- **Primary**: `#2E2A6B` (deep indigo)
- **Background**: `#FAF9F6` (warm paper)
- **Accent**: `#E8A33D` (amber — due-date urgency)
- **Display font**: Inter (headings)
- **Body font**: Inter (body)
- **Layout**: Persistent 3-pillar left sidebar (Files | Classes | ERP)

---

## 8. Ordered Build Tasks

Each task ends in a runnable, testable state. Commit after each.

### Task 0 — Database Setup
- Start MySQL service (already running)
- Create `usap` database: `mysql -u root -e "CREATE DATABASE usap"`
- Create `.env` with `DATABASE_URL=mysql://root@localhost:3306/usap`

### Task 1 — Scaffold Monorepo
- Root `package.json` with `"workspaces": ["apps/*"]`
- `apps/server/`: Express + TypeScript, `src/index.ts` with `GET /health`
- `apps/web/`: Vite + React + TypeScript, `App.tsx` rendering "USAP"
- Root `tsconfig.base.json`, `.eslintrc`, `.prettierrc`, `.gitignore`, `.env.example`
- Root `package.json` script: `"dev": "npm run dev --workspaces --if-present"` for concurrent dev

**Verify**: `GET /health` returns 200, Vite dev server loads

### Task 2 — Prisma + MySQL Setup
- Write `schema.prisma` with `provider = "mysql"` and all 12 models
- Run `npx prisma migrate dev --name init`
- Seed script: 1 admin, 1 teacher, 2 students, 1 class, sample folder/file

**Verify**: Migration succeeds, seed data visible in MySQL

### Task 3 — Auth Module (Backend)
- `modules/auth/`: register, login, refresh endpoints
- bcrypt hashing, JWT access (15m) + refresh (7d)
- Middleware: `authenticate`, `authorize(roles[])`
- zod validation in `auth.types.ts`

**Verify**: Supertest: login returns a valid JWT

### Task 4 — Frontend Auth Flow
- `LoginPage` with email/password form
- `AuthContext` storing JWT, refresh logic
- Protected routes redirect: Admin→`/admin`, Teacher→`/teacher`, Student→`/student`
- Dashboard shell pages (empty layout with sidebar nav)

**Verify**: Login redirects to correct role dashboard

### Task 5 — File Storage Module (Backend)
- `StorageProvider` interface in `src/storage/` (put, get, delete, list)
- `LocalStorageProvider` via multer + disk
- File CRUD: upload (multipart), list (folder filter + search), get, soft-delete
- Folder CRUD: create, list, rename

**Verify**: Upload a file via curl, list it

### Task 6 — File Storage Module (Frontend)
- Drive-style UI: folder tree sidebar, file grid main area
- Upload button with drag-and-drop
- Search/filter bar (name, tag)
- Context menu: rename, move, delete
- Visual design: indigo `#2E2A6B`, paper `#FAF9F6`, amber `#E8A33D`

**Verify**: Full Drive-like UI working

### Task 7 — Version History
- Re-upload same filename in same folder → create `FileVersion` record
- `GET /api/files/:id/versions` endpoint
- Version list panel in UI, restore old versions

**Verify**: Re-upload → version list grows

### Task 8 — Recycle Bin
- Soft-delete: `deletedAt DateTime?` on File
- `GET /api/files/trash` lists soft-deleted files
- `POST /api/files/:id/restore` and `DELETE /api/files/:id/permanent`
- 30-day purge: lazy check on list

**Verify**: Delete → trash → restore works end-to-end

### Task 9 — Classes Module
- Backend: create class (teacher), generate 6-char join code, join (student), list
- Frontend: class cards; teacher "Create Class"; student "Join by Code"

**Verify**: Teacher creates class, student joins via code

### Task 10 — Assignments Module
- Teacher creates assignment (title, description, due date, max score, optional file)
- Student sees assignment list with due-date countdown
- Amber highlight on due-soon items

**Verify**: Teacher posts assignment, student sees it

### Task 11 — Submissions Module
- Student submits: uploads file → creates `Submission` linking assignment→file
- Teacher sees submissions, grades with score + feedback
- Student sees their grades

**Verify**: Full submission + grading flow

### Task 12 — Attendance Module
- Teacher marks attendance per class per date (bulk: students with PRESENT/ABSENT/LATE)
- Student sees own attendance records and percentage

**Verify**: Attendance recorded and displayed correctly

### Task 13 — Grades/ERP Module
- Admin/teacher CRUD for `GradeRecord` (term, marks, GPA point)
- Student transcript view: all grades, simple GPA calc
- ERP dashboard section

**Verify**: Student sees transcript with GPA

### Task 14 — Unified Dashboard
- Per-role landing: upcoming deadlines, recent files, attendance summary
- Persistent left-rail: Files | Classes | ERP as three equal pillars

**Verify**: Single landing page per role with all data

### Task 15 — Polish Pass
- Empty states for all list views
- Loading skeletons, error boundaries
- Responsive layout (mobile sidebar collapses)
- Consistent visual design with palette + fonts

**Verify**: No placeholder UI, responsive

### Task 16 — Testing Pass
- Unit tests for all services (Vitest)
- Integration tests: submission grading, file versioning, role-guarded routes (Supertest)

**Verify**: `npm test` passes in both apps

---

## 9. Definition of Done (MVP)

- All three roles log in and see a role-appropriate dashboard
- Student uploads file, organizes into folder, finds via search
- Teacher creates class, posts assignment, grades submission
- Student sees attendance % and grades in ERP view
- File versioning and recycle-bin restore work end-to-end
- `npm test` passes in both `apps/server` and `apps/web`

---

## 10. Deferred (Phase 2+)

- Notifications (email/push)
- Messaging/discussion boards per class
- Fee management, timetable builder
- Mobile app (Flutter)
- AI features: auto-tagging, plagiarism check, performance prediction
