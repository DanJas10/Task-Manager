# Task Management Application

A full-stack task management web application built for the college assignment.

## Features
- User registration and login with JWT authentication
- Password hashing with bcrypt
- Create, read, update and delete tasks
- Task status: To Do, In Progress, Completed
- Priority: Low, Medium, High
- Due dates
- Search and status filtering
- Dashboard statistics
- Responsive design for desktop and mobile
- REST API with Express.js
- Simple JSON file persistence, so no MongoDB installation is required

## Tech Stack
- Frontend: HTML, CSS, Vanilla JavaScript
- Backend: Node.js, Express.js
- Authentication: JWT + bcryptjs
- Database/persistence: JSON files

## Requirements
- Node.js 18 or newer

## Run the project

### 1. Start the backend

```bash
cd backend
npm install
npm start
```

The API runs at `http://localhost:5000`.

### 2. Open the frontend

Open `frontend/index.html` in your browser.

For the smoothest local development experience, you can also use VS Code Live Server on the `frontend` folder.

## Demo account
You can create your own account from the Register page.

## API endpoints

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Tasks
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

All task endpoints require a Bearer JWT token.

## Project structure

```text
task-management-app/
├── backend/
│   ├── data/
│   │   ├── users.json
│   │   └── tasks.json
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── tasks.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── app.js
│   └── styles.css
└── README.md
```

## Notes for submission
The application demonstrates full-stack structure, API integration, authentication, CRUD operations, dynamic data handling and responsive UI. WebSockets were not included because they are optional in the assignment.
