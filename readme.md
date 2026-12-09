# TaskFlow API

A multi-user task management REST API (a small backend version of Trello / Todoist), built with **Node.js, Express.js and MySQL**.

Users sign up, log in, create projects and manage tasks inside those projects. Every user can only see and change **their own** projects and tasks.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL (`mysql2`)
- **Auth:** JWT (`jsonwebtoken`) + password hashing with `bcrypt`
- **Validation:** Joi
- **Config:** dotenv
- **Testing:** Postman

## Features

- User registration and login with bcrypt-hashed passwords and JWT tokens
- Protected routes using an auth middleware that verifies the JWT
- Project CRUD (create, list, get one, update, delete)
- Task CRUD nested under projects
- **Ownership-based authorization**: a user can never read or modify another user's projects or tasks
- Request validation with Joi for every write endpoint
- Centralized error handler with proper HTTP status codes and consistent JSON responses

## Project Structure

```
Task-Flow/
├── server.js
├── db.js
└── src/
    ├── controllers/    # auth, project and task logic
    ├── middleware/     # JWT auth, error handler
    ├── routes/         # auth, project and task routes
    └── validators/     # Joi schemas
```

## API Endpoints

### Auth (public)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create a new user |
| POST | `/api/auth/login` | Log in and receive a JWT |

### Projects (protected)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/projects` | Create a project |
| GET | `/api/projects` | List the logged-in user's projects |
| GET | `/api/projects/:id` | Get one project |
| PUT | `/api/projects/:id` | Update a project |
| DELETE | `/api/projects/:id` | Delete a project |

### Tasks (protected)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/projects/:projectId/tasks` | Create a task in a project |
| GET | `/api/projects/:projectId/tasks` | List tasks in a project |
| GET | `/api/tasks/:id` | Get one task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Protected routes need the header:

```
Authorization: Bearer <your_jwt_token>
```

## Getting Started

```bash
git clone https://github.com/ankitapatelanki/Task-Flow.git
cd Task-Flow
npm install
```

Create a `.env` file in the project root (it is git-ignored):

```
PORT=5000
DB_HOST=localhost
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=taskflow
JWT_SECRET=your_jwt_secret
```

Run the server:

```bash
node server.js
```

## Author

**Ankita Patel**, Node.js Backend Developer
GitHub: [ankitapatelanki](https://github.com/ankitapatelanki) | LinkedIn: [ankitapatelanki](https://linkedin.com/in/ankitapatelanki)
