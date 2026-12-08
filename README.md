# Mini Issue Tracker (MERN)

A small issue tracker where each user registers, logs in and manages **only their own**
issues. Passwords are hashed with bcrypt, the session is a JWT in an **HTTP-only cookie**,
and searches/filters run server-side.

- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT, bcryptjs, express-validator
- **Frontend:** React 18 (Vite), React Router, Axios, Context API

---

## 1. Project structure

```
mini-issue-tracker/
├── prompt.md
├── README.md
├── PROJECT_STRUCTURE.md          # provided spec (keep it at the repo root)
├── .gitignore
│
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── .env                      # local only, gitignored
│   └── src/
│       ├── server.js             # entry: load env, connect DB, listen
│       ├── app.js                # express app, cors, cookies, routes, 404 + errors
│       ├── config/db.js
│       ├── models/{User,Issue}.js
│       ├── controllers/{authController,issueController}.js
│       ├── routes/{authRoutes,issueRoutes}.js
│       ├── middleware/{authMiddleware,validate,errorHandler}.js
│       ├── validators/{authValidators,issueValidators}.js
│       └── utils/{generateToken,asyncHandler,escapeRegex}.js
│
└── client/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── .env.example
    ├── .env
    └── src/
        ├── main.jsx
        ├── App.jsx               # routes
        ├── index.css
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── components/{ProtectedRoute,Navbar,IssueCard,IssueForm,FilterBar,ConfirmModal,Loader,ErrorMessage}.jsx
        ├── pages/{Login,Register,Dashboard}.jsx
        └── hooks/useDebounce.js
```

Two small deviations from the spec tree, both additive: `utils/asyncHandler.js` (one
consistent async error pattern) and `utils/escapeRegex.js` (regex-escaping unit), plus the
Vite scaffolding files (`index.html`, `vite.config.js`, `index.css`) which Vite requires.

---

## 2. Setup

### Requirements

- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas connection string)

### 1. Start MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod

# or run it directly in a terminal
mongod --dbpath /path/to/your/data/dir
```

### 2. Backend

```bash
cd server
npm install
cp .env.example .env      # then edit JWT_SECRET
npm run dev               # http://localhost:5000  (nodemon)
```

`.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mini-issue-tracker
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Check it is up: `curl http://localhost:5000/api/health` → `{"success":true,...}`

### 3. Frontend

```bash
cd client
npm install
npm run dev               # http://localhost:5173
```

`.env`:

```
VITE_API_URL=http://localhost:5000/api
```

The API only accepts CORS requests from `CLIENT_URL`, so if you change the Vite port,
update `server/.env` too.

### Scripts

| Where  | Command       | What it does              |
|--------|---------------|---------------------------|
| server | `npm run dev` | nodemon on `src/server.js`|
| server | `npm start`   | plain node                |
| client | `npm run dev` | Vite dev server           |
| client | `npm run build` | production build        |

---

## 3. API

Base URL: `/api`. All responses use `{ success, data }` or
`{ success: false, message, errors: [{ field, msg }] }`.

### Auth

| Method | Endpoint         | Auth | Body                          | Success |
|--------|------------------|------|-------------------------------|---------|
| POST   | `/auth/register` | No   | `name`, `email`, `password`   | 201 + sets cookie |
| POST   | `/auth/login`    | No   | `email`, `password`           | 200 + sets cookie |
| POST   | `/auth/logout`   | Yes  | –                             | 200, clears cookie |
| GET    | `/auth/me`       | Yes  | –                             | 200 `{ user }` |

### Issues (all protected, always scoped to the logged-in user)

| Method | Endpoint      | Body / Query                                                            | Success |
|--------|---------------|-------------------------------------------------------------------------|---------|
| POST   | `/issues`     | `title`, `description`, `priority?`, `status?`                           | 201 |
| GET    | `/issues`     | `?search=&status=&priority=`                                             | 200 `{ issues, count }` |
| GET    | `/issues/:id` | –                                                                        | 200 `{ issue }` |
| PUT    | `/issues/:id` | any of `title`, `description`, `priority`, `status`                      | 200 |
| DELETE | `/issues/:id` | –                                                                        | 200 `{ id }` |

### Status codes

| Code | When |
|------|------|
| 200 | OK |
| 201 | Created |
| 400 | Validation error, invalid ObjectId, no updatable fields |
| 401 | Not authenticated / bad credentials / expired token |
| 404 | Not found — also returned for another user's issue |
| 409 | Email already registered |
| 500 | Unexpected server error |

---

## 4. Test results

Filled in after running the app (section 9 of the spec). `actual` / `pass/fail` are blank
on purpose — nothing has been executed against your MongoDB yet.

| # | Scenario | Steps | Expected | Actual | Pass/Fail |
|---|----------|-------|----------|--------|-----------|
| 1 | Register with valid data | `POST /auth/register` with name/email/password | 201, cookie set, DB password is a bcrypt hash | | |
| 2 | Register with duplicate email | Register the same email twice | 409 "Email already registered" | | |
| 3 | Login with wrong password | `POST /auth/login` with a bad password | 401 "Invalid credentials" | | |
| 4 | Access issues without cookie | `GET /api/issues` with no cookie | 401 | | |
| 5 | Create issue with missing title | `POST /api/issues` with description only | 400 with a `title` field error | | |
| 6 | Cross-user authorization | A creates an issue; B calls `GET`/`PUT`/`DELETE` on its `_id` | 404 for all three, A's issue unchanged | | |
| 7 | Filter by status + priority | `GET /api/issues?status=Open&priority=High` | Only the current user's matching issues | | |
| 8 | Case-insensitive search | `GET /api/issues?search=LOGIN` | Matches "Login page bug" | | |
| 9 | Delete: cancel vs confirm | Open delete modal, press Cancel, then Delete → confirm | Cancel keeps the issue; confirm removes it and it disappears from the list | | |
| 10 | Refresh while logged in | Log in, press F5 | Still logged in (`/auth/me` returns 200) | | |
| 11 | Invalid ObjectId | `GET /api/issues/123` with a valid cookie | 400, server keeps running | | |
| 12 | Logout | Click Log out, then reload | Cookie cleared, redirected to `/login`, `/api/issues` is 401 | | |

---

## 5. Key design points (be ready to defend these)

1. **Register/login** — validate → hash with bcrypt (10 rounds) → save → sign
   `{ id }` JWT → set cookie. Login selects `+password` explicitly (the field is
   `select: false`), compares, and returns the *same* "Invalid credentials" message for
   unknown email and wrong password (no user enumeration).
2. **Cookie flags** — `httpOnly` (JS cannot read the token), `secure` in production,
   `sameSite: "lax"` locally and `"none"` in production (needed if client and API are on
   different sites; `none` requires `secure`), `maxAge` 7 days, `path: "/"`.
   `clearAuthCookie` reuses the exact same options, so logout actually clears it.
3. **CORS** — `origin: CLIENT_URL` + `credentials: true`, and the client sets
   `withCredentials: true`. Without both, the browser silently drops the cookie.
4. **Auth middleware** — reads `req.cookies.token`, `jwt.verify`, loads the user,
   sets `req.user`; anything missing/invalid → 401. Mounted on the whole issues router.
5. **Ownership** — every issue query carries `createdBy: req.user._id`
   (`findOne`, `findOneAndUpdate`, `findOneAndDelete`). Never `findById`. `createdBy` is
   always set from `req.user`, never from the body; updates are whitelisted to
   `title/description/priority/status`, so mass assignment is impossible. Another user's
   issue is a **404**, not a 403, so the API does not leak which ids exist.
6. **Search/filter** — the filter object starts as `{ createdBy }`, then adds `status`,
   `priority` and a case-insensitive `$regex` on `title` with the input escaped by
   `escapeRegex` (no regex injection, no ReDoS). Enum values are validated by
   express-validator, `.sort({ createdAt: -1 })`.
7. **Validation/errors** — express-validator chains + `validate` → 400 with per-field
   errors; `param("id").isMongoId()` → 400 instead of a Mongoose `CastError` crash. All
   controllers are wrapped in `asyncHandler` and throw `ApiError`; one `errorHandler`
   maps ApiError, Mongoose ValidationError, CastError, duplicate key (11000) and JWT
   errors to the standard shape.
8. **Session across refresh** — the token lives only in the cookie, so `AuthContext`
   calls `GET /auth/me` on mount, keeps `loading` true until it resolves, and
   `ProtectedRoute` shows a loader then either renders or redirects. No token in
   localStorage.
9. **Frontend** — debounced search (350 ms) so one request per pause, not per keystroke;
   filters are sent as query params; delete goes through `ConfirmModal`; loading, empty
   and error states are all rendered; a 401 on any protected call clears the user and
   sends them to `/login`.

---

## 6. Bug / improvement write-up

Use the template from section 10 of the spec once you have run the tests. Good candidates
that this codebase deliberately guards against (pick one and describe it in your own words):

- `Issue.findById(id)` without `createdBy` → any logged-in user can read/edit another
  user's issue. Here: `findOne({ _id, createdBy: req.user._id })`.
- Logout that does not clear the cookie because `clearCookie` used different options.
  Here: `clearAuthCookie` derives them from `cookieOptions()`.
- A `CastError` 500 on `GET /api/issues/abc`. Here: `param("id").isMongoId()` → 400.

```
Problem:
Impact:
How found:
Fix (before / after):
Verified:
```
