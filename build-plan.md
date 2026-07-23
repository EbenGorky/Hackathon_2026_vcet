# Build Plan: Unified Student Academic Platform (USAP)

> A single platform combining Google Drive-style file storage, Google Classroom-style
> assignment workflows, and ERP-style academic records for students, teachers, and admins.

This document is written to be handed directly to an AI coding agent (e.g. opencode) as
a build spec. It defines scope, stack, data model, folder structure, and an ordered task
list so the agent can implement the project incrementally and verify each step.

---

## 1. Goal & Scope

Build a web application (MVP) with three roles — **Student**, **Teacher**, **Admin** —
that combines:

1. **File Storage module** (Drive-like): upload, organize, search, version, recycle bin
2. **Classroom module** (Classroom-like): classes, assignments, submissions, grading
3. **ERP module**: student profile, attendance, grades/transcript, timetable

**Out of scope for MVP** (explicitly defer): mobile app, AI auto-tagging, plagiarism
detection, payment/fee processing, real-time chat. Note these as "Phase 3" stubs only.

---

## 2. Tech Stack (fixed — do not substitute without reason)

| Layer | Choice | Notes |
|---|---|---|
| Frontend | React + Vite + TypeScript | SPA, role-based routing |
| Styling | Tailwind CSS | fast to iterate, utility-first |
| Backend | Node.js + Express + TypeScript | REST API |
| Database | PostgreSQL | via Prisma ORM |
| File storage | Local disk (dev) via `multer`, abstracted behind a `StorageProvider` interface so S3/Firebase can be swapped in later | Do not hard-code disk paths outside the provider |
| Auth | JWT (access + refresh token), bcrypt for password hashing | Role stored in JWT claims |
| Validation | zod (shared schemas between frontend/backend where practical) | |
| Testing | Vitest (unit), Supertest (API integration) | |

Monorepo layout using npm workspaces — no need for Turborepo/Nx at MVP scale.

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

Each backend `modules/<name>/` follows: `<name>.routes.ts`, `<name>.controller.ts`,
`<name>.service.ts`, `<name>.types.ts`. Keep controllers thin — business logic in services.

---

## 4. Data Model (Prisma schema, entities)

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

Relationships: `File.folderId → Folder`, `Submission.fileId → File` (submissions are
files, reusing the file module rather than duplicating storage logic — this is the key
integration point between the Drive module and the Classroom module).

---

## 5. Core API Surface (MVP)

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

Role guard middleware checks JWT role claim against each route's allowed roles.

---

## 6. Ordered Build Tasks (give these to the coding agent one at a time)

Each task should end in a runnable, testable state. Do not start task N+1 until N
builds and its smoke test passes.

1. **Scaffold monorepo** — npm workspaces, TS configs, ESLint/Prettier, empty
   Express server responding on `/health`, empty Vite React app.
2. **Prisma + Postgres setup** — write `schema.prisma` from §4, run initial migration,
   seed script with 1 admin, 1 teacher, 2 students.
3. **Auth module** — register/login/refresh, bcrypt hashing, JWT issue/verify
   middleware, role guard. Test: Supertest hits `/api/auth/login` and gets a token.
4. **Frontend auth flow** — login page, auth context storing token, protected routes
   redirecting by role to the right dashboard shell.
5. **File storage module (backend)** — `StorageProvider` interface + local disk
   implementation, upload/list/get/delete endpoints, folder CRUD.
6. **File storage module (frontend)** — Drive-style UI: folder tree, file grid,
   upload button, search/filter bar, rename/delete.
7. **Version history** — on re-upload of same filename in same folder, create a
   `FileVersion` row instead of overwriting; UI shows version list per file.
8. **Recycle bin** — soft-delete flag on `File`, trash view, restore/permanent-delete
   actions, scheduled purge after 30 days (cron or lazy check).
9. **Classes module** — create class (teacher), join by code (student), class list
   views for both roles.
10. **Assignments module** — teacher creates assignment (with optional attachment
    file), students see assignment list with due dates.
11. **Submissions module** — student submits (uploads a file → creates linked
    `Submission`), teacher sees submission list, grades + leaves feedback.
12. **Attendance module** — teacher marks attendance per class per date; student
    sees their own attendance %.
13. **Grades/ERP module** — grade record CRUD (admin/teacher), student transcript
    view, simple GPA calculation.
14. **Unified dashboard** — combine deadlines (assignments), recent files, and
    attendance summary into one landing view per role.
15. **Polish pass** — empty states, error handling, loading states, responsive
    layout, apply visual design direction (see §7).
16. **Testing pass** — unit tests for services, integration tests for the 3
    highest-risk flows: submission grading, file versioning, role-guarded routes.

---

## 7. Frontend Visual Direction (for the coding agent to follow, not improvise)

Avoid default "AI generated dashboard" look (generic blue/indigo SaaS palette, cookie
cutter card grids). Give the coding agent explicit tokens rather than leaving it open:

- **Palette**: pick one grounded, non-default accent (e.g. deep indigo `#2E2A6B` +
  warm paper background `#FAF9F6` + a single amber highlight `#E8A33D` for due-date
  urgency) — or substitute your own; the point is to *fix specific hex values before
  coding starts* so the agent doesn't default to generic Tailwind blue-600.
- **Type**: one display face for headings (dashboard titles, class names), one body
  face for everything else — set this in `tailwind.config` as named font families,
  not inline.
- **Layout signature**: the one memorable structural idea — e.g. a persistent
  left-rail that shows Files / Classes / ERP as three *equal* pillars (not nested
  menus), reinforcing "this is one merged product," not three bolted-together apps.

---

## 8. Environment & Setup Notes for the Agent

- Use `.env` for `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `STORAGE_DIR`.
- Provide a `docker-compose.yml` with a Postgres service for local dev.
- README must document: install, migrate, seed, run dev (both apps), run tests.
- Commit after each numbered task in §6 with a message matching the task name —
  this makes it easy to review/rollback per milestone.

---

## 9. Definition of Done for MVP

- All three roles can log in and see a role-appropriate dashboard.
- A student can upload a file, organize it into a folder, and find it via search.
- A teacher can create a class, post an assignment, and grade a submission.
- A student can see their attendance % and grades in the ERP view.
- File versioning and recycle-bin restore both work end-to-end.
- `npm test` passes in both `apps/server` and `apps/web`.

---

## 10. Deferred / Phase 2+ (list only, don't build yet)

- Notifications (email/push) for due dates and grade posting
- Messaging/discussion boards per class
- Fee management, timetable builder
- Mobile app (Flutter)
- AI features: auto-tagging, plagiarism check, performance prediction
