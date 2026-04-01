# Smart Task Manager

A full-stack task management app built with React, Node.js/Express, and MongoDB.

## Features
- **Authentication** — JWT-based signup and login
- **Task CRUD** — Create, read, update, and delete tasks
- **Priority levels** — High, Medium, Low with colour-coded badges
- **Complete/uncomplete** — Toggle tasks with one click
- **Progress tracking** — Live stats and a progress bar
- **Filtering** — Filter by status (active/done) or priority

---

## Folder Structure

```
smart-task-manager/
├── backend/
│   ├── server.js              # Express entry point
│   ├── package.json
│   ├── .env.example           # Copy to .env and fill in values
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── models/
│   │   ├── User.js            # User schema (bcrypt hashing built-in)
│   │   └── Task.js            # Task schema
│   ├── routes/
│   │   ├── auth.js            # POST /signup  POST /login  GET /me
│   │   └── tasks.js           # Full CRUD + toggle endpoint
│   └── middleware/
│       └── auth.js            # JWT protect middleware
│
└── frontend/
    ├── package.json
    └── src/
        ├── App.js             # Root component + routing logic
        ├── api/
        │   └── axios.js       # Axios instance with JWT interceptor
        ├── context/
        │   └── AuthContext.js # Global auth state + hooks
        ├── components/
        │   ├── Auth/
        │   │   ├── Login.js
        │   │   └── Signup.js
        │   ├── Tasks/
        │   │   ├── TaskList.js    # Main task view, CRUD wiring
        │   │   ├── TaskCard.js    # Individual task row
        │   │   ├── TaskForm.js    # Add / edit modal form
        │   │   └── TaskProgress.js # Stats + progress bar
        │   └── Layout/
        │       └── Navbar.js
        └── styles/
            └── index.css      # All global styles
```

---

## Prerequisites

- **Node.js** v18 or later — https://nodejs.org
- **MongoDB** running locally OR a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

---

## Setup Instructions

### 1. Clone or download the project

```bash
git clone <your-repo-url>
cd smart-task-manager
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Open `.env` and set:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart-task-manager
JWT_SECRET=choose_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

> **Tip:** For MongoDB Atlas, replace `MONGO_URI` with the connection string from your Atlas dashboard.

Start the backend:

```bash
# Production
npm start

# Development (auto-restarts on file changes)
npm run dev
```

You should see:
```
Server running on http://localhost:5000
MongoDB connected: localhost
```

### 3. Set up the frontend

Open a **new terminal** and run:

```bash
cd frontend
npm install
npm start
```

The React app opens at **http://localhost:3000** and proxies API calls to port 5000.

---

## API Reference

All task routes require an `Authorization: Bearer <token>` header.

| Method | Endpoint               | Description              |
|--------|------------------------|--------------------------|
| POST   | /api/auth/signup       | Create account           |
| POST   | /api/auth/login        | Login, receive JWT       |
| GET    | /api/auth/me           | Get current user         |
| GET    | /api/tasks             | Get all tasks (+ stats)  |
| POST   | /api/tasks             | Create a task            |
| GET    | /api/tasks/:id         | Get single task          |
| PUT    | /api/tasks/:id         | Update task              |
| DELETE | /api/tasks/:id         | Delete task              |
| PATCH  | /api/tasks/:id/toggle  | Toggle completed status  |

### Query params for GET /api/tasks

| Param     | Values                  | Example                      |
|-----------|-------------------------|------------------------------|
| priority  | high, medium, low       | /api/tasks?priority=high     |
| completed | true, false             | /api/tasks?completed=false   |
| sort      | any Task field (prefix - for desc) | /api/tasks?sort=-createdAt |

---

## Tech Stack

| Layer       | Technology          |
|-------------|---------------------|
| Frontend    | React 18            |
| State       | React Context + Hooks |
| HTTP client | Axios               |
| Backend     | Node.js + Express   |
| Database    | MongoDB + Mongoose  |
| Auth        | JWT + bcryptjs      |

---

## Common Issues

**"MongoDB connection error"**
Make sure MongoDB is running locally: `mongod --dbpath /data/db`
Or check your Atlas connection string in `.env`.

**"Invalid token" on every request**
Ensure `JWT_SECRET` in `.env` matches what was used to sign existing tokens.
Signing out and back in generates a fresh token.

**CORS errors**
Verify `CLIENT_URL=http://localhost:3000` in the backend `.env`.
