# TaskFlow

Full-stack project management tool (Trello/Asana-inspired) built for a web development internship.

## Stack
- Frontend: React + Vite, Tailwind CSS, React Router, Axios, Lucide, @hello-pangea/dnd
- Backend: Node.js, Express, Socket.IO, Mongoose
- Database: MongoDB Atlas

## Setup
Backend:
```
cd backend
npm install
```

Copy the environment template, then fill in `MONGO_URI` and `JWT_SECRET`:
```
Copy-Item .env.example .env
```
Use `cp .env.example .env` on macOS/Linux.

Start the backend:
```
npm run dev
```

Frontend:
```
cd frontend
npm install
```

Copy the frontend environment template:
```
Copy-Item .env.example .env
```
Use `cp .env.example .env` on macOS/Linux.

Start the frontend:
```
npm run dev
```

## Env
backend/.env: PORT, MONGO_URI, DB_NAME, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL
frontend/.env: VITE_API_URL, VITE_SOCKET_URL

## Features
Auth, projects, members, kanban drag-and-drop, tasks, comments, notifications, real-time socket updates, dashboard stats.