# Chat Application Prototype — Documentation

This document describes the **Chat Application Prototype** for your clients. It is written in simple language and focuses on what the application does and how to use it.

---

## 1. What This Application Does

The prototype is a **chat application** that supports:

- **One-to-one (1:1) chat** — Two people can have a private conversation.
- **Group chat** — A room where several people can discuss a topic (e.g. organizing an event or a trip).
- **AI assistant** — In any room, users can ask for help with:
  - Planning a **trip** (roadmap, tickets, hiring a guide for traditional places).
  - **Organizing an event** (checklist, dates, venue, etc.).
  - The AI returns **predefined suggestions** (hardcoded in this prototype).

- **Roles and permissions (RBAC)**  
  - **Admin** — Can create **group rooms** and **add members** to those rooms (similar to WhatsApp group admin).  
  - **User** — Can use 1:1 chat, join rooms they are added to, add friends, and use the AI assistant.

- **Friends** — Users can add other users as friends (like WhatsApp contacts).

- **Logs** — The server writes logs (e.g. requests, errors) to files under a `logs/` folder for support and debugging.

- **Redis cache** — The server can use Redis to cache recent chats for faster loading:
  - **30 most recent chats** per user are cached with their **last message** (TTL configurable, default 15 min).
  - The **top 10** of those chats also have their **last 20 messages** cached (TTL default 10 min), so opening those conversations is faster.
  - When a new message is sent, the relevant caches are updated so users see up-to-date data.

---

## 2. Main Concepts (Simple Terms)

| Term        | Meaning |
|------------|---------|
| **User**   | A person who has registered (email, username, password). |
| **Room**   | A chat space. It can be **direct** (1:1) or **group**. |
| **Message**| A text sent in a room. Can be normal text or an **AI suggestion**. |
| **Admin**  | A user with the “admin” role. Only admins can create group rooms and add members. |
| **Friend** | Another user you have added to your friend list. |

---

## 3. How to Run the Application (For Your Team)

1. **Install Node.js** (v18 or newer) on the machine.
2. **Install MongoDB** and start it (the app stores data in MongoDB).
3. **Install Redis** (optional but recommended) and start it for recent-chats and top-10 message caching.
4. In the project folder, copy `.env.example` to `.env` and set:
   - `MONGODB_URI` — e.g. `mongodb://localhost:27017/chat-app-prototype`
   - `REDIS_URL` — e.g. `redis://localhost:6379` (if Redis is not running, the app still works; cache is skipped).
   - `JWT_SECRET` — a secret string for security (change in production).
5. Run:
   - `npm install`
   - `npm run dev`
6. The server runs at **http://localhost:3000** (or the port you set in `.env`).

**Health check:** Open or request **http://localhost:3000/api/health**. You should get a simple “ok” response.

---

## 4. API Overview (For Demos and Integration)

All API paths below are relative to the base URL (e.g. `http://localhost:3000/api`).

### 4.1 Authentication (No login required)

- **POST /api/auth/register**  
  - Body: `username`, `email`, `password`  
  - Creates a new user (role is “user” by default).

- **POST /api/auth/login**  
  - Body: `email`, `password`  
  - Returns a **token**. Use this token in the `Authorization: Bearer <token>` header for all other requests.

### 4.2 Users (Requires login)

- **GET /api/users/profile** — Get my profile.
- **GET /api/users/friends** — List my friends.
- **GET /api/users/users** — List users (to find people to chat with or add as friends).
- **POST /api/users/friends/:friendId** — Add a user as friend (e.g. like WhatsApp).

### 4.3 Rooms (Requires login)

- **POST /api/rooms/direct**  
  - Body: `otherUserId`  
  - Creates or returns the 1:1 room with that user. Any user can do this.

- **POST /api/rooms/group** — **Admin only**  
  - Body: `name`, optional `topic`, optional `memberIds`  
  - Creates a group room (e.g. “Trip to Tokyo”, “Event planning”).

- **GET /api/rooms** — List rooms I am in.
- **GET /api/rooms/:roomId** — Get one room (only if I am a member).
- **POST /api/rooms/:roomId/members/:userId** — **Admin only** — Add a member to a group room.

### 4.4 Messages (Requires login)

- **POST /api/rooms/:roomId/messages**  
  - Body: `content`, optional `type`  
  - Send a text message in the room.

- **GET /api/rooms/:roomId/messages**  
  - Query: optional `limit`, `before` (for older messages)  
  - Get messages in the room.

- **POST /api/rooms/:roomId/ask-agent**  
  - Body: `message` (e.g. “Plan a trip to Kyoto”, “Help organize an event”)  
  - The “AI” returns a **hardcoded suggestion** (trip roadmap, tickets, local guide, event checklist, etc.) and stores it as an AI suggestion in the room.

### 4.5 AI Agent (Requires login)

- **POST /api/ai/suggest**  
  - Body: `message`  
  - Same as “ask-agent” but without attaching to a room; useful for testing the AI responses.

---

## 5. RBAC Summary (Who Can Do What)

| Action                    | User | Admin |
|---------------------------|------|--------|
| Register / Login          | Yes  | Yes   |
| 1:1 chat (create direct room) | Yes  | Yes   |
| Add friends               | Yes  | Yes   |
| Send / read messages      | In rooms they are in | Same |
| Ask AI agent in a room    | Yes  | Yes   |
| **Create group room**     | No   | **Yes** |
| **Add members to group**  | No   | **Yes** |

---

## 6. AI Agent (Prototype Behavior)

The “AI” in this prototype does **not** call an external AI model. It uses **hardcoded phrases** based on keywords in the user’s message, for example:

- **Trip / travel / destination** → Suggestions about roadmaps, tickets, local guides for traditional places.
- **Event / organize / meeting** → Suggestions about checklists, venue, date, invitations.
- **Ticket / reservation / book** → Suggestions about booking early, cancellation policy.
- **Guide / traditional place / cultural** → Suggestions about hiring a local guide.
- **Roadmap / plan / itinerary** → Suggestions about day-by-day plans.

This makes the prototype **presentable and predictable** for demos. Later, you can replace this with a real AI model and keep the same API.

---

## 7. Logs

- Logs are written under the **logs/** directory (path can be set with `LOG_DIR` in `.env`).
- Typical files:
  - **combined.log** — General request and application logs.
  - **error.log** — Errors only.
- Log level can be set with `LOG_LEVEL` (e.g. `info`, `debug`).

---

## 8. Project Structure (For Developers)

The backend is organized in layers so it stays **modular and scalable**:

- **Controllers** — Handle HTTP: they return status codes and send responses; they do **not** contain business logic.
- **Services** — Contain **business logic** (e.g. “create room”, “send message”, “get AI suggestion”).
- **Repositories (DB layer)** — Talk to the database (Mongoose models); services call repositories, not the database directly.
- **Models** — Mongoose schemas (User, Room, Message).
- **Middleware** — Authentication (JWT), RBAC (admin-only routes), validation, request logging, error handling.
- **Routes** — Map URLs to controllers and middleware.

This follows **SOLID** and keeps the backend **extendable** (e.g. adding a new feature or swapping the AI implementation).

**Redis cache (optional):**
- **Recent chats:** For each user, the 30 most recent rooms (by last activity) plus the last message per room are stored in Redis. TTL: `REDIS_TTL_RECENT_CHATS` (default 900 seconds = 15 min).
- **Top 10 room messages:** For the first 10 of those rooms, the latest 20 messages are also cached so loading the conversation is fast. TTL: `REDIS_TTL_ROOM_MESSAGES` (default 600 seconds = 10 min).
- When someone sends a message, the app updates the room’s “last activity” and invalidates the affected user and room caches so the next request gets fresh data.

---

## 9. Making an Admin User (For Demos)

By default, new users are created with role **user**. To test admin features (create group, add members):

1. Register a user (e.g. via POST /api/auth/register).
2. In MongoDB, set that user’s **role** to **"admin"** (e.g. with MongoDB Compass or `mongosh`).
3. Log in with that user and use the admin-only endpoints with the returned token.

---

## 10. Quick Demo Flow (For Non-Technical Clients)

1. **Register** two users (e.g. “alice” and “bob”).
2. **Make one user an admin** in the database (see above).
3. **Login** as admin and create a **group room** (e.g. “Trip to Kyoto”).
4. **Add the other user** to the group (admin endpoint).
5. **Login** as either user, **send messages** in the room and **ask the AI** (e.g. “Plan a trip to Kyoto”, “Book tickets”, “Hire a guide for traditional places”).
6. Show that the **AI** returns structured suggestions (roadmap, tickets, guide, etc.) and that **only the admin** can create groups and add members.

This demonstrates 1:1 chat (create direct room between two users), group chat, RBAC, and the AI event/trip assistant in one flow.

---

*End of documentation. For technical details, see the source code and comments in the repository.*
