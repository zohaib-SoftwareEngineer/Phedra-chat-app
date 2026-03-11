# Phedra Chat App

Real-time chat application (Phedra) with 1:1 and group chat, AI assistant (hardcoded prototype responses), RBAC, and a React frontend.

## Project layout

- **`backend/`** — Node.js (Express), MongoDB, Redis, Socket.io, JWT, Swagger
- **`frontend/`** — React (Vite), Tailwind, Socket.io client

## Quick start (local)

### Backend

```bash
cd backend
cp .env.example .env
# Set MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run dev
```

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api-docs`
- Health: `GET http://localhost:3000/api/health`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

- App: `http://localhost:5173` (proxies `/api` and `/socket.io` to backend)

## Run with Docker

From the **project root** (where `docker-compose.yml` lives):

```bash
docker compose up --build
```

- App: **http://localhost** (frontend via nginx)
- API: **http://localhost/api**
- Swagger: **http://localhost/api-docs**
- MongoDB: `localhost:27017`, Redis: `localhost:6379`

Optional env (create `.env` in project root or export):

- `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_PHONE`

## Features

- 1:1 and group rooms; add members by phone
- Real-time messages (Socket.io)
- AI assistant (prototype responses)
- JWT auth; RBAC (admin/user)
- See **backend/DOCUMENTATION.md** and **backend/ARCHITECTURE.md** for details.

## Tech stack

- **Backend:** Node.js, Express, Mongoose, Redis, Socket.io, JWT, Winston, Swagger
- **Frontend:** React, Vite, Tailwind, Axios, Socket.io-client
