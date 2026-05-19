# TaskFlow – Full Stack Task Management Application

TaskFlow is a modern full-stack task management application inspired by Kanban-style workflows. It allows users to create boards, manage tasks, organize work visually, and track progress through customizable stages.

The project is split into two repositories:

* **Frontend:** React + Tailwind CSS based UI
* **Backend:** Node.js + Express + MongoDB REST API

---

# Features

## Authentication

* User Registration
* User Login
* JWT-based Authentication
* Persistent Login using Local Storage
* Protected API Routes

## Board Management

* Create task boards
* Delete boards
* Automatic default boards for new users:

  * To Do
  * In Progress
  * Review
  * Done

## Task Management

* Create tasks
* Edit tasks
* Delete tasks
* Move tasks between boards
* Priority levels:

  * Low
  * Medium
  * High
* Due dates
* Tags support
* Assignee field

## UI/UX

* Responsive modern interface
* Drag-and-drop task movement
* Multiple task views
* Clean dashboard design
* Interactive task cards
* Icons powered by Lucide React

---

# Tech Stack

## Frontend

* React 19
* Tailwind CSS
* Lucide React Icons
* Fetch API

## Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT Authentication
* bcryptjs
* CORS

---

# Project Structure

## Frontend Structure

```bash
TaskFlow-Frontend-main/
│
├── public/
├── src/
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
│
├── package.json
├── postcss.config.js
└── .env
```

## Backend Structure

```bash
TaskFlow-Project-main/
│
├── server.js
├── package.json
└── .gitignore
```

---

# Backend API Endpoints

## Authentication Routes

| Method | Endpoint             | Description                |
| ------ | -------------------- | -------------------------- |
| POST   | `/api/auth/register` | Register a new user        |
| POST   | `/api/auth/login`    | Login user                 |
| GET    | `/api/auth/me`       | Get current logged in user |

## Board Routes

| Method | Endpoint          | Description    |
| ------ | ----------------- | -------------- |
| GET    | `/api/boards`     | Get all boards |
| POST   | `/api/boards`     | Create a board |
| DELETE | `/api/boards/:id` | Delete a board |

## Task Routes

| Method | Endpoint         | Description   |
| ------ | ---------------- | ------------- |
| GET    | `/api/tasks`     | Get all tasks |
| POST   | `/api/tasks`     | Create a task |
| PUT    | `/api/tasks/:id` | Update task   |
| DELETE | `/api/tasks/:id` | Delete task   |

## Health Check

| Method | Endpoint      | Description         |
| ------ | ------------- | ------------------- |
| GET    | `/api/health` | Server status check |

---

# Database Models

## User Model

```js
{
  email,
  password,
  name,
  createdAt
}
```

## Board Model

```js
{
  userId,
  name,
  color,
  position,
  createdAt
}
```

## Task Model

```js
{
  userId,
  boardId,
  title,
  description,
  priority,
  assignee,
  tags,
  dueDate,
  position,
  createdAt
}
```

---

# Installation Guide

# 1. Clone Repositories

```bash
git clone <frontend-repo-url>
git clone <backend-repo-url>
```

---

# 2. Setup Backend

## Navigate to Backend Folder

```bash
cd TaskFlow-Project-main
```

## Install Dependencies

```bash
npm install
```

## Create `.env`

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

## Start Backend Server

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

Backend runs on:

```bash
http://localhost:5000
```

---

# 3. Setup Frontend

## Navigate to Frontend Folder

```bash
cd TaskFlow-Frontend-main
```

## Install Dependencies

```bash
npm install
```

## Create `.env`

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Start Frontend

```bash
npm start
```

Frontend runs on:

```bash
http://localhost:3000
```

---

# Authentication Flow

1. User registers or logs in
2. Backend validates credentials
3. JWT token is generated
4. Token stored in browser localStorage
5. Frontend sends token in Authorization headers
6. Protected routes validate token using middleware

---

# Key Functionalities Explained

## Drag and Drop Workflow

The frontend stores the dragged task in component state and updates the task’s board assignment dynamically when dropped into another board.

## Protected Routes

The backend uses JWT middleware to:

* Verify token validity
* Fetch authenticated user
* Restrict unauthorized access

## Default Board Creation

When a new user registers, the backend automatically creates four starter workflow boards.

---

# Deployment

## Frontend Deployment

The frontend is configured to work with:

* Vercel
* Netlify
* Render

## Backend Deployment

The backend can be deployed on:

* Render
* Railway
* Cyclic
* VPS servers

## MongoDB Hosting

Recommended:

* MongoDB Atlas

---

# Security Features

* Password hashing using bcryptjs
* JWT authentication
* CORS protection
* Protected API endpoints
* User-specific board and task isolation

---

# Future Improvements

Possible enhancements for the project:

* Real-time collaboration
* Team workspaces
* Task comments
* File uploads
* Notifications
* Calendar integration
* Activity logs
* Dark mode
* Search and filtering
* Role-based access control

---

# Scripts

## Frontend Scripts

```bash
npm start
npm run build
npm test
```

## Backend Scripts

```bash
npm start
npm run dev
```

---

# Environment Variables

## Frontend

```env
REACT_APP_API_URL=
```

## Backend

```env
MONGODB_URI=
JWT_SECRET=
PORT=
```

---

# Learning Outcomes From This Project

This project demonstrates:

* Full-stack application architecture
* REST API development
* JWT authentication
* MongoDB schema design
* React state management
* CRUD operations
* Secure authentication systems
* Frontend-backend integration
* Deployment workflow

---

# Author

Developed as a full-stack task management system using React, Express, and MongoDB.

---

# License

This project is open-source and available under the MIT License.
