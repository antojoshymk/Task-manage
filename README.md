# Task Manager (MERN-style backend, Vanilla frontend)

## Task Manager — Full Stack (Node/Express + MongoDB + Vanilla Frontend)

## Features
- A compact, production-ready Task Management web application with a Node/Express backend, MongoDB persistence, JWT authentication and a polished plain-HTML/CSS/JavaScript frontend.

## Structure
- backend/ - Express API
  - config/db.js - MongoDB connection
  - controllers/ - request handlers
  - middleware/ - auth + error
  - models/ - Mongoose models
  - routes/ - API routes
  - server.js - entry
- frontend/ - static HTML/CSS/JS

---

## Tech stack
- Backend: Node.js, Express, Mongoose
- Auth: JWT (jsonwebtoken), bcrypt for password hashing
- Frontend: Vanilla HTML5, CSS3, JavaScript (Fetch API)
- Database: MongoDB (Atlas or self-hosted)
- Dev tooling: nodemon, dotenv, morgan, npm

---

## Key Features
- User registration and login (secure password hashing + JWT)
- Create / Read / Update / Delete tasks (user-scoped)
- Task filtering by status and search by title
- Protected API routes with middleware
- Responsive, professional split-layout UI (login/register) and dashboard
- Message notifications, animations, and polished UI/UX

---

## Repository structure
- `backend/`
  - `server.js` — application entry and graceful error handlers
  - `package.json` — backend scripts & dependencies
  - `config/db.js` — MongoDB connection helper
  - `models/` — `User.js`, `Task.js` (Mongoose schemas)
  - `controllers/` — `authController.js`, `taskController.js`
  - `routes/` — `auth.js`, `tasks.js`
  - `middleware/` — `authMiddleware.js`, `errorMiddleware.js`
- `frontend/`
  - `index.html`, `register.html`, `dashboard.html`
  - `css/styles.css` — site styles and responsive rules
  - `js/auth.js`, `js/dashboard.js` — front-end logic
- `postman_collection.json` — sample API requests

---

## Environment variables
Create a `.env` file inside the `backend/` folder with at least:

```
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-strong-jwt-secret>
PORT=5000        # optional
```

Notes:
- If `MONGO_URI` is not provided the server will log a message and skip connecting to Atlas (a mock/in-memory fallback was used during development).
- Use a strong `JWT_SECRET` in production.

---

## Install & Run (development)
1. Backend

```bash
cd backend
npm install
# Run with nodemon (auto-restart on changes):
npm run dev
# Or start normally:
npm start
```

2. Frontend (static)

You can open `frontend/index.html` directly in the browser for simple local testing, or serve the `frontend/` directory with a static server. Example using Python:

```bash
cd frontend
python -m http.server 3000
# Open: http://localhost:3000/index.html
```

When running locally ensure the backend base URL used in `frontend/js/*` points to `http://localhost:5000/api` (this is the default behavior when `location.hostname` is `localhost`).

---

## API (summary)
All task routes are protected and expect an `Authorization: Bearer <token>` header.

Auth:
- `POST /api/auth/register` — body: `{ name, email, password }` → returns `{ token, user }`
- `POST /api/auth/login` — body: `{ email, password }` → returns `{ token, user }`

Tasks (protected):
- `GET /api/tasks` — optional query `?status=Pending&q=keyword`
- `POST /api/tasks` — body: `{ title, description, status }`
- `PUT /api/tasks/:id` — update a task
- `DELETE /api/tasks/:id` — delete a task

Example fetch header:
```
{ 'Content-Type': 'application/json', 'Authorization': 'Bearer <token>' }
```

---

## Troubleshooting (common issues)
- nodemon shows `app crashed - waiting for file changes`:
  - Check terminal logs for the stack trace. The project includes process-level handlers in `server.js` that will log uncaught exceptions and unhandled rejections.
  - Typical causes: port already in use (`EADDRINUSE`) — kill other `node` processes or restart. Example (Windows PowerShell):

```powershell
# find processes using port 5000
netstat -ano | findstr :5000
# kill by pid
taskkill /PID <pid> /F
```

- `Auth error: jwt malformed` — indicates frontend sent an invalid or expired token. Log out and log back in to get a fresh token.

- MongoDB connection: if connection fails, verify `MONGO_URI` and Atlas IP/network access (allow your IP or 0.0.0.0/0 for testing).

---

## Testing
- Use `postman_collection.json` to test register/login and task endpoints.
- Manual flow to verify: register → login → save token in localStorage → open `dashboard.html` → create, edit, delete tasks.

---

## Deployment notes
- Set `MONGO_URI` and `JWT_SECRET` in environment variables on the host.
- Use `npm start` for production.
- Consider serving frontend statically from the same Express server to simplify deployment.

---

## Credits
- UI & project scaffold by MJ Creations — © 2026 MJ Creations. All rights reserved.

---

If you want, I can also:
- Add a one-command script to start backend + static frontend concurrently, or
- Serve `frontend/` from Express so the app runs from a single server.

Which would you prefer?


## Environment
Create a `.env` in `backend/` (or set env vars):

MONGO_URI=your_mongo_uri
JWT_SECRET=your_jwt_secret
PORT=5000

## Install & Run
1. Backend

```bash
cd backend
npm install
npm run dev    # requires nodemon, or npm start
```

2. Serve frontend (simple ways)
- Open `frontend/index.html` in browser (for local dev with API at http://localhost:5000)
- Or serve static folder via a static host pointing to `frontend/` and set API base accordingly.

## API Endpoints
- `POST /api/auth/register` {name,email,password}
- `POST /api/auth/login` {email,password}
- `GET /api/tasks` (auth) optional query `?status=Completed&q=keyword`
- `POST /api/tasks` (auth) {title,description,status}
- `PUT /api/tasks/:id` (auth)
- `DELETE /api/tasks/:id` (auth)

Include header: `Authorization: Bearer <token>`

## Postman
See `postman_collection.json` for sample requests.

## Deployment Notes
- Ensure `MONGO_URI` and `JWT_SECRET` are set in deployment env.
- Use `npm start` in production.
- Configure a static file host for `frontend/` or serve via same Express server.

