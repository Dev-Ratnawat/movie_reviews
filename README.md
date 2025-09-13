# Movie Review Platform - Assignment (Minimal Fullstack)

This repository contains a minimal, ready-to-run **full-stack** movie review platform skeleton:
- Backend: Node.js + Express + MongoDB (Mongoose)
- Frontend: React (Vite)

## What is included
- Backend API with auth (JWT), movies, reviews, basic watchlist (in-memory demo).
- Frontend React SPA with Home, Movies listing, and Movie detail pages.
- Example `.env.example` files for both frontend and backend.

## How to run

### Backend
1. `cd backend`
2. Copy `.env.example` to `.env` and fill `MONGO_URI` (e.g., mongodb://localhost:27017/moviereview)
3. `npm install`
4. `npm run dev` (requires nodemon) or `npm start`

### Frontend
1. `cd frontend`
2. Copy `.env.example` to `.env` (update VITE_API_BASE if backend is hosted elsewhere)
3. `npm install`
4. `npm start`

## Notes
- This is a minimal, educational skeleton. For production, consider:
  - Storing watchlist in DB
  - Using secure httpOnly cookies for tokens
  - Proper input sanitation and rate limiting rules
  - Deploying with environment variables and HTTPS
  - Adding tests, CI, and Dockerization

## API (short)
- `POST /api/auth/register` - register (body: username,email,password)
- `POST /api/auth/login` - login (body: email,password) -> returns `{ token }`
- `GET /api/movies` - list (query: page,limit,genre,q,minRating)
- `GET /api/movies/:id` - get movie + reviews
- `POST /api/movies/:id/reviews` - add review (auth header required)



## New features (Admin UX & Audit)
### Admin UX
- Confirmation modals added for delete actions in Admin -> Movies and Admin -> Users.
- Toast notifications for create/update/delete actions.
- Loading spinners for async calls.

### Admin users list
- Server-side pagination and search added for `GET /api/admin/users?page=1&limit=10&search=foo`.
- Frontend supports search and pagination controls.

### Audit logs
- Admin actions are recorded in `AuditLog` collection (model: `backend/src/models/AuditLog.js`).
- Actions logged: `movie.create`, `movie.update`, `movie.delete`, `user.update`, `user.delete`.
- Endpoint: `GET /api/admin/audit-logs?page=1&limit=20` (admin-only).
- Frontend page: `/admin/audit-logs`.

### Role checks
- Frontend hides Admin link unless `user.isAdmin` is true (stored in auth state).
- Routes under `/admin/*` require admin role via `ProtectedRoute adminOnly={true}`.
- Backend still enforces admin via `adminOnly` middleware.

### How to test
1. Create or update a user in the database to have `isAdmin: true`.
2. Login with that admin account in the frontend.
3. Use Admin -> Users to search/delete users and Admin -> Movies to create/edit/delete movies.
4. Visit Admin -> Audit Logs to see the recorded actions.

