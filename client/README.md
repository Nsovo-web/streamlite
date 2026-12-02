# StreamLite

A Netflix-style movie browsing app built with the MERN stack. Users sign up, create up to five profiles, browse trending and genre rows powered by TMDB, search with filters, rate titles, keep a personal My List, and pick up where they left off.

> **Status:** work in progress. The backend and the main frontend features are built. The styling pass and deployment are still to come (see [Roadmap](#roadmap)).

## Features

- Email and password accounts with secure cookie-based sessions
- Up to 5 profiles per account, with an optional Kids flag
- Home page with Trending and genre rows, plus a "Continue watching" row
- Title details page with backdrop, cast, genres, runtime and a YouTube trailer
- Search by title with genre and year filters, debounced input and "Load more" pagination
- Per-profile My List
- Per-profile thumbs up and thumbs down ratings
- Simulated watch progress (a demo "Play" adds 25% each press, since the app does not host video)
- Deleting a profile also deletes its ratings and progress

## Tech stack

| Area | Tools |
| --- | --- |
| Frontend | React, Vite, React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Mongoose |
| Auth | JWT in an httpOnly cookie, bcryptjs password hashing |
| Validation | Zod |
| Security | Helmet, express-rate-limit, CORS with credentials, 10 KB body limit |
| Movie data | TMDB API (proxied and cached by the server) |
| Testing | Node's built-in test runner with Supertest |

## Project structure

```
streamlite/
  client/
    src/
      api/          axios instance
      components/   Layout, MovieCard, Row, ProtectedRoute
      context/      AuthContext, ProfileContext
      hooks/        useDebounce
      pages/        AuthForm, Profiles, Home, Details, Search, MyList
  server/
    src/
      config/       database connection
      controllers/  auth logic
      middleware/   auth, validation, error handling
      models/       User, Profile, Rating, WatchProgress
      routes/       auth, profiles, movies, ratings, progress
      services/     TMDB client with in-memory cache
      utils/        profile ownership check
    test/           API tests
```

## Getting started

### Prerequisites

- Node.js (a current LTS version)
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, a database user, and your IP address allowed under Network Access
- A free [TMDB](https://www.themoviedb.org/) API key (use the "API Key" value, not the Read Access Token)

### 1. Install dependencies

```
cd server
npm install

cd ../client
npm install
```

### 2. Configure the server

Create `server/.env` (never commit this file):

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/streamlite?retryWrites=true&w=majority
JWT_SECRET=<a long random string>
CLIENT_URL=http://localhost:5173
TMDB_API_KEY=<your tmdb api key>
NODE_ENV=development
```

Generate a secret with:

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The `streamlite` database and its collections are created automatically the first time data is saved.

### 3. Run the app

In two terminals:

```
cd server
npm run dev
```

```
cd client
npm run dev
```

Open `http://localhost:5173`. In development the Vite dev server proxies `/api` requests to `http://localhost:5000`, so the browser only talks to one origin and cookies work without extra CORS setup.

### 4. Run the tests

```
cd server
npm test
```

The tests cover health, input validation, authentication guards and the 404 handler. They do not need a database connection.

## API reference

All routes are under `/api`. Every route except `health`, `auth/register` and `auth/login` requires the login cookie.

| Method | Route | Description |
| --- | --- | --- |
| GET | `/health` | Health check |
| POST | `/auth/register` | Create an account and sign in |
| POST | `/auth/login` | Sign in |
| POST | `/auth/logout` | Sign out |
| GET | `/auth/me` | Current user |
| GET | `/profiles` | List the user's profiles |
| POST | `/profiles` | Create a profile (max 5) |
| DELETE | `/profiles/:id` | Delete a profile with its ratings and progress |
| GET | `/profiles/:id/list` | Get My List (TMDB ids) |
| POST | `/profiles/:id/list` | Add a title to My List |
| DELETE | `/profiles/:id/list/:tmdbId` | Remove a title from My List |
| GET | `/movies/trending` | Trending movies this week |
| GET | `/movies/genres` | Genre list |
| GET | `/movies/genre/:genreId` | Popular movies in a genre |
| GET | `/movies/search?q=&genre=&year=&page=` | Search or filter movies |
| GET | `/movies/:id` | Movie details with videos and credits |
| GET | `/ratings?profileId=` | A profile's ratings |
| PUT | `/ratings` | Create or change a rating (`up` or `down`) |
| DELETE | `/ratings/:profileId/:tmdbId` | Remove a rating |
| GET | `/progress?profileId=` | Unfinished titles, most recent first |
| PUT | `/progress` | Save watch progress (0 to 100) |

## Security notes

- Passwords are hashed with bcrypt and never stored or returned in plain text.
- Login tokens are signed with `JWT_SECRET` and sent in an httpOnly cookie, so page scripts cannot read them. Cookies use `secure` and `sameSite: none` in production.
- Login and register are rate limited (20 attempts per 15 minutes per IP).
- Every profile-scoped route checks that the profile belongs to the signed-in user, so one account cannot read or change another's data.
- Request bodies are validated with Zod and limited to 10 KB.
- Login errors use the same message for a wrong email and a wrong password.
- Secrets live in `.env`, which is excluded from Git.

## Known limitations

- TMDB's text search does not support genre filtering, so the genre dropdown is disabled while the search box has text.
- "Play" is a demo. It shows the YouTube trailer and advances a stored progress value, because no video is hosted. Some studios disable embedding for their trailers, so the page also links to the video on YouTube.
- The TMDB cache and the login rate limiter are held in server memory, so they reset when the server restarts.
- The interface is not styled yet.

## Troubleshooting

- **MongoDB `ReplicaSetNoPrimary` or timeout on startup:** your IP address is probably not allowed in Atlas. Add your current IP under Network Access, or check that the cluster is not paused.
- **Vite fails with a blocked native file on Windows:** Smart App Control can block the native binding that Vite 8 uses. This project uses Vite 7 to avoid it.
- **PowerShell and files created with `>` or `Set-Content`:** these can save UTF-16 text, which npm and Git cannot read. Create config files in your editor as UTF-8.

## Roadmap

- [x] Backend: Express server, MongoDB, auth, profiles, My List, TMDB proxy with caching, ratings and progress, security hardening and tests
- [x] Frontend: Vite and React scaffold, auth and profile contexts, layout, home rows, details page, search, My List
- [ ] Styling pass, loading and error states
- [ ] Deployment: API on Render, client on Vercel, live demo link

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB.