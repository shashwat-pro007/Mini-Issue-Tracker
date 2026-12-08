# Prompt Log - Mini Issue Tracker

Every important AI prompt used while building this project, in order.

---

## **Prompt 1 - Full MERN build (master prompt)**

**Prompt I gave:**

> ROLE
> You are my senior full-stack engineer. I am practicing for an "AI-Assisted Coding
> Assessment" and have VERY LITTLE TIME. Do the whole build yourself in one go. Do not
> stop to ask for approval between steps.
>
> PROJECT
> Build a "Mini Issue Tracker" with the MERN stack (MongoDB, Express, React + Vite, Node.js).
> PROJECT_STRUCTURE.md is the source of truth for folder structure, models, APIs, auth
> flow, validation rules and test cases. Follow it exactly unless something is clearly
> wrong; if you deviate, note it in one line.
>
> REQUIREMENTS (summary)
> - Register (name, email, password), login, logout; bcrypt-hashed passwords; JWT stored
>   in an HTTP-only cookie; protected routes and APIs.
> - Logged-in users can create, view, update and delete (with confirmation) their own
>   issues. Fields: title, description, priority (Low/Medium/High),
>   status (Open/In Progress/Resolved).
> - Search by title; filter by status; filter by priority.
> - Authorization: a user must never view, update or delete another user's issue.
> - Input validation, error handling, auth middleware, clean structure, MongoDB storage.
>
> HOW TO WORK (FAST MODE)
> 1. Build the ENTIRE project in one pass: backend first, then frontend. No phases, no
>    waiting for "next".
> 2. Output every file with its full path and COMPLETE code. No "...", no placeholders,
>    no pseudo-code. I must be able to copy each file as-is.
> 3. Order of output:
>    a) Folder tree
>    b) Backend files (config, models, middleware, validators, controllers, routes, app, server)
>    c) Frontend files (api, context, components, pages, hooks, App, main)
>    d) package.json dependency lists, .env.example files, and the exact install/run commands
>    e) prompt.md (see below)
>    f) README.md with setup steps, API table and an empty test-results table
> 4. Keep the code simple and readable. Do not add libraries or features that are not
>    required. Use async/await and one consistent error-handling pattern.
> 5. After the code, give a SHORT explanation (max ~25 lines) of the key design points
>    I must be able to defend: auth flow, cookie settings, ownership check on every issue
>    query, how search/filter is built, how the session survives a page refresh.
>
> SECURITY RULES (non-negotiable, build them in from the start)
> - Password field `select: false`; never return the hash.
> - JWT in HTTP-only cookie (httpOnly, sameSite, secure in production); CORS with
>   credentials and a fixed origin; cookie-parser.
> - Auth middleware sets req.user from the cookie; 401 otherwise.
> - Every issue query includes `createdBy: req.user._id`. Never findById(id) alone.
>   Never take createdBy from req.body. Whitelist updatable fields.
> - Return 404 for another user's issue.
> - Validate inputs and ObjectId params (400, not a crash). Escape the search string
>   before using it in a regex.
> - Same generic error for wrong email or wrong password.
> - Frontend: withCredentials true, restore session with GET /auth/me on load,
>   ProtectedRoute, debounced search, delete confirmation modal, loading/empty/error states.
>
> PROMPT LOG (prompt.md)
> - Create `prompt.md` at the project root.
> - Entry 1 is this master prompt. Add one entry for every later prompt we use
>   (testing, fixes, review) using this format:
>
>   ## Prompt N - <short title>
>   **Prompt I gave:** <exact text>
>   **What AI produced:** <1-3 lines>
>   **What I reviewed/changed:** <honest notes>
>
> - Leave "What I reviewed/changed" for Entry 1 as a short placeholder for me to fill in
>   after I read the code. Do not pretend I already reviewed it.
>
> NOTHING IS TESTED YET
> - Do NOT claim any test has passed during the build step. If you cannot run code in
>   your environment, say so in one line. Testing happens only after I run the app and
>   come back with results.
>
> END OF YOUR FIRST RESPONSE
> Finish with exactly this:
> 1. "Run checklist": the commands to start MongoDB, the server and the client.
> 2. The list of test cases we will run next (from PROJECT_STRUCTURE.md section 9,
>    at least 10, including the cross-user authorization test) in a table with columns:
>    # | scenario | steps | expected | actual (blank) | pass/fail (blank).
> 3. One line: "Reply with your test results or errors and we will fix them."

**What AI produced:** The full backend (config, models, middleware, validators, controllers,
routes, app, server), the full React client (api, context, components, pages, hooks, App,
main, styles), both package.json files, `.env.example` files, this `prompt.md` and `README.md`.

**What I reviewed/changed:** _TODO - fill this in yourself after reading the code. Be honest:
what you actually read, what you changed, and why._

---

<!-- Add the next prompts below as we go. Format:

## Prompt 2 - <short title>
**Prompt I gave:** <exact text>
**What AI produced:** <1-3 lines>
**What I reviewed/changed:** <honest notes>

-->
