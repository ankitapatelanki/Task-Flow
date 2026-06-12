# 📋 TaskFlow API — Backend Assignment (English)

> **Level:** Intermediate
> **Stack:** Node.js + Express + MySQL + JWT + bcrypt
> **Estimated time:** 3–4 days

---

## 1. Project Overview

TaskFlow is a **multi-user task management REST API** (a small backend version of Trello/Todoist).

Each user creates an account, logs in, and creates/manages **tasks** inside their own **projects**. A user can only view and edit their own data — they cannot touch another user's data. This is the real core of the assignment: **authentication + authorization + relational data**.

No frontend is required. Just build the API and test it with Postman/Thunder Client.

---

## 2. Tech Requirements (Mandatory)

| Item | Requirement |
|------|-------------|
| Runtime | Node.js (v18+) |
| Framework | Express.js |
| Database | MySQL (`mysql2` driver, ideally a connection pool) |
| Auth | JWT (`jsonwebtoken`) |
| Password security | bcrypt (`bcrypt` or `bcryptjs`) |
| Env management | `dotenv` (keep secrets in `.env`, never hardcode them) |
| Validation | Manual or `express-validator` (your choice) |

**Rules:**
- Passwords must **never** be stored as plain text — always hash them with bcrypt.
- JWT secret and DB credentials go in a `.env` file. Add `.env` to `.gitignore`.
- API responses are always JSON, with proper HTTP status codes (200, 201, 400, 401, 403, 404, 409, 500).

---

## 3. Database Schema

Three tables: `users`, `projects`, `tasks`. Relations: one user has many projects, one project has many tasks.

```sql
CREATE DATABASE IF NOT EXISTS taskflow;
USE taskflow;

-- USERS
CREATE TABLE users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,           -- bcrypt hash (~60 chars)
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PROJECTS
CREATE TABLE projects (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL,                    -- owner
    name        VARCHAR(150) NOT NULL,
    description TEXT,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_project_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
);

-- TASKS
CREATE TABLE tasks (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    project_id  INT NOT NULL,
    title       VARCHAR(200) NOT NULL,
    description TEXT,
    status      ENUM('todo','in_progress','done') NOT NULL DEFAULT 'todo',
    priority    ENUM('low','medium','high') NOT NULL DEFAULT 'medium',
    due_date    DATE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_task_project
        FOREIGN KEY (project_id) REFERENCES projects(id)
        ON DELETE CASCADE
);
```

> **Note:** `ON DELETE CASCADE` means — if a user is deleted, their projects and tasks are deleted too. If a project is deleted, its tasks are deleted.

---

## 4. API Endpoints + Payloads (Ready to Copy)

Base URL: `http://localhost:3000/api`

> For protected routes, send the header: `Authorization: Bearer <token>`

---

### 🔓 AUTH (Public)

#### `POST /api/auth/register`

**Request:**
```json
{
  "name": "Akash",
  "email": "akash@mail.com",
  "password": "secret123"
}
```

**Response `201 Created`:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "name": "Akash",
    "email": "akash@mail.com",
    "created_at": "2026-06-02T10:30:00.000Z"
  }
}
```

**Response `409 Conflict` (email already exists):**
```json
{ "error": "Email already registered" }
```

---

#### `POST /api/auth/login`

**Request:**
```json
{
  "email": "akash@mail.com",
  "password": "secret123"
}
```

**Response `200 OK`:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Akash",
    "email": "akash@mail.com"
  }
}
```

**Response `401 Unauthorized` (wrong email or password):**
```json
{ "error": "Invalid email or password" }
```

---

### 🔒 PROJECTS (Protected)

#### `POST /api/projects`

**Request:**
```json
{
  "name": "Website Redesign",
  "description": "New version of the company landing page"
}
```

**Response `201 Created`:**
```json
{
  "message": "Project created",
  "project": {
    "id": 1,
    "user_id": 1,
    "name": "Website Redesign",
    "description": "New version of the company landing page",
    "created_at": "2026-06-02T10:35:00.000Z"
  }
}
```

---

#### `GET /api/projects`

**Request:** no body, just the token header.

**Response `200 OK`:**
```json
{
  "projects": [
    {
      "id": 1,
      "user_id": 1,
      "name": "Website Redesign",
      "description": "New version of the company landing page",
      "created_at": "2026-06-02T10:35:00.000Z"
    },
    {
      "id": 2,
      "user_id": 1,
      "name": "Mobile App",
      "description": null,
      "created_at": "2026-06-02T11:00:00.000Z"
    }
  ]
}
```

---

#### `GET /api/projects/:id`  → e.g. `/api/projects/1`

**Response `200 OK`:**
```json
{
  "project": {
    "id": 1,
    "user_id": 1,
    "name": "Website Redesign",
    "description": "New version of the company landing page",
    "created_at": "2026-06-02T10:35:00.000Z"
  }
}
```

---

#### `PUT /api/projects/:id`  → e.g. `/api/projects/1`

**Request:**
```json
{
  "name": "Website Redesign v2",
  "description": "Updated scope with blog section"
}
```

**Response `200 OK`:**
```json
{
  "message": "Project updated",
  "project": {
    "id": 1,
    "user_id": 1,
    "name": "Website Redesign v2",
    "description": "Updated scope with blog section",
    "created_at": "2026-06-02T10:35:00.000Z"
  }
}
```

---

#### `DELETE /api/projects/:id`  → e.g. `/api/projects/1`

**Response `200 OK`:**
```json
{ "message": "Project deleted" }
```

---

### 🔒 TASKS (Protected)

#### `POST /api/projects/:projectId/tasks`  → e.g. `/api/projects/1/tasks`

**Request:**
```json
{
  "title": "Design homepage mockup",
  "description": "Hero section + nav in Figma",
  "status": "todo",
  "priority": "high",
  "due_date": "2026-06-10"
}
```
> `status`, `priority`, `due_date`, `description` are optional. Only `title` is mandatory.

**Response `201 Created`:**
```json
{
  "message": "Task created",
  "task": {
    "id": 1,
    "project_id": 1,
    "title": "Design homepage mockup",
    "description": "Hero section + nav in Figma",
    "status": "todo",
    "priority": "high",
    "due_date": "2026-06-10",
    "created_at": "2026-06-02T11:10:00.000Z",
    "updated_at": "2026-06-02T11:10:00.000Z"
  }
}
```

---

#### `GET /api/projects/:projectId/tasks`

**Query params (optional):**
```
GET /api/projects/1/tasks?status=todo&priority=high&page=1&limit=10
```

**Response `200 OK`:**
```json
{
  "tasks": [
    {
      "id": 1,
      "project_id": 1,
      "title": "Design homepage mockup",
      "description": "Hero section + nav in Figma",
      "status": "todo",
      "priority": "high",
      "due_date": "2026-06-10",
      "created_at": "2026-06-02T11:10:00.000Z",
      "updated_at": "2026-06-02T11:10:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

---

#### `GET /api/tasks/:id`  → e.g. `/api/tasks/1`

**Response `200 OK`:**
```json
{
  "task": {
    "id": 1,
    "project_id": 1,
    "title": "Design homepage mockup",
    "description": "Hero section + nav in Figma",
    "status": "todo",
    "priority": "high",
    "due_date": "2026-06-10",
    "created_at": "2026-06-02T11:10:00.000Z",
    "updated_at": "2026-06-02T11:10:00.000Z"
  }
}
```

---

#### `PUT /api/tasks/:id`  → e.g. `/api/tasks/1`

**Request:** (send only the fields you want to update)
```json
{
  "status": "in_progress",
  "priority": "medium"
}
```

**Response `200 OK`:**
```json
{
  "message": "Task updated",
  "task": {
    "id": 1,
    "project_id": 1,
    "title": "Design homepage mockup",
    "description": "Hero section + nav in Figma",
    "status": "in_progress",
    "priority": "medium",
    "due_date": "2026-06-10",
    "created_at": "2026-06-02T11:10:00.000Z",
    "updated_at": "2026-06-02T11:25:00.000Z"
  }
}
```

---

#### `DELETE /api/tasks/:id`  → e.g. `/api/tasks/1`

**Response `200 OK`:**
```json
{ "message": "Task deleted" }
```

---

### ⚠️ Common Error Responses

**`401 Unauthorized` (token missing or invalid):**
```json
{ "error": "Authentication token required" }
```

**`403 Forbidden` (trying to access another user's resource):**
```json
{ "error": "You do not have access to this resource" }
```

**`404 Not Found`:**
```json
{ "error": "Resource not found" }
```

**`400 Bad Request` (validation failed):**
```json
{
  "error": "Validation failed",
  "details": ["password must be at least 6 characters"]
}
```

---

## 5. Authorization Rules (⭐ Most Important Part)

This is what makes the assignment intermediate — just logging in is not enough:

1. Every protected route passes through an **auth middleware** that verifies the token and sets `req.userId`.
2. When a user accesses a project/task, **check that the resource actually belongs to them**:
   - Is the project's `user_id` === the logged-in `userId`?
   - Does the task's project belong to the logged-in user?
3. Resource does not exist → `404`.
4. Resource belongs to someone else → `403 Forbidden`.

> Example: User A tries to edit User B's task via `PUT /tasks/5` → this must be blocked.

---

## 6. Validation Rules

- `name`, `email`, `password` required on register; valid email format; password min 6 chars.
- Lowercasing + trimming the email is good practice.
- Project `name` required, max 150 chars.
- Task `title` required. If `status` and `priority` are provided, they must be among the allowed ENUM values, otherwise `400`.
- `due_date` must be a valid date format (`YYYY-MM-DD`).
- Return a clear error message on invalid input (see the `400` example above).

---

## 7. Suggested Folder Structure

```
taskflow-api/
├── src/
│   ├── config/
│   │   └── db.js              # mysql2 connection pool
│   ├── middleware/
│   │   ├── auth.js            # JWT verify middleware
│   │   └── errorHandler.js    # global error handler
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── project.controller.js
│   │   └── task.controller.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── project.routes.js
│   │   └── task.routes.js
│   ├── utils/
│   │   └── validators.js
│   └── app.js
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

**`.env.example`:**
```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=taskflow
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=1d
```

---

## 8. Bonus Features (Optional — extra marks 🌟)

Do whichever you can manage, none are mandatory:

- **Task counts** — in `GET /projects`, return total/completed task counts for each project (use a SQL JOIN + GROUP BY).
- **Search** — search tasks by title (`?search=login`).
- **Sorting** — `?sort=due_date&order=asc`.
- **Change password** endpoint (verify the old password first).

---

## 9. Testing Checklist

Make sure all of this works in Postman before submitting:

- [ ] Register → success, duplicate email → 409
- [ ] Login → returns a token, wrong password → 401
- [ ] Protected route without a token → 401
- [ ] Project CRUD works on your own data
- [ ] Accessing another user's project/task → 403 / 404
- [ ] Task filter (`status`, `priority`) returns correct results
- [ ] Pagination works
- [ ] Invalid input → 400 with a message
- [ ] Password is stored hashed in the DB (not plain)

---

## 10. Submission

1. GitHub repo (public or grant access).
2. **`README.md`** with: setup steps, endpoint list with sample request/response, and which bonus features you did.
3. Include a `schema.sql` file in the repo.
4. `.env` must **not** be in the repo (keep it in `.gitignore`).
5. (Optional) Export a Postman collection and add it to the repo.

---

## 11. Evaluation Criteria

| Area | Weight |
|------|--------|
| Auth (correct JWT + bcrypt) | 25% |
| Authorization / ownership checks | 25% |
| Database design + queries (no SQL injection) | 20% |
| Validation + error handling + status codes | 15% |
| Code structure & README | 15% |
| Bonus features | +10% extra |

> **Security note:** Always use **parameterized queries** (`?` placeholders) in SQL — never build queries via string concatenation, or you'll be open to SQL injection and lose marks.

---

**Good luck! 🚀** Build a solid auth flow first, then CRUD, then ownership checks — going in that order keeps confusion low.