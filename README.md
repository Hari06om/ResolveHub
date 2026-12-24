# ResolveHub

**Smart IT Service Desk & Incident Management Platform** built on the MERN stack (MongoDB, Express, React, Node.js).

Employees report IT incidents, support agents investigate and resolve them, and administrators manage users, assignments and service performance — with workload-based auto-assignment, SLA deadlines, a full activity timeline and strict server-side separation of public replies and internal staff notes.

![ResolveHub landing page](docs/screenshots/00-landing.png)

---

## Contents

- [Problem and solution](#problem-and-solution)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Database design](#database-design)
- [Business rules](#business-rules)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Demo accounts](#demo-accounts)
- [API reference](#api-reference)
- [Testing](#testing)
- [Screenshots](#screenshots)
- [Security](#security)
- [Design decisions](#design-decisions)
- [Known limitations and future work](#known-limitations-and-future-work)
- [Code0 usage](#code0-usage)

---

## Problem and solution

**Problem.** IT issues arrive through email, calls and chat messages, so ownership, priority, progress and history are hard to track.

**Solution.** One system to create, assign, track, discuss and close incidents, with role-specific dashboards, SLA monitoring and a searchable activity history.

## Features

### Employee
- Overview dashboard with awaiting / in-progress / on-hold / resolved counts and recent tickets.
- Create tickets with subject, description, category, priority (with live SLA targets) and an optional attachment (PNG, JPG, GIF, WEBP, PDF, TXT, up to 5 MB).
- **My Tickets**: search (ID, subject, description), status / priority / category filters, sorting, pagination.
- Ticket detail with public conversation and timeline. Internal notes are never shown (they are not even sent by the API).
- Confirm a resolution (close) or reopen the ticket; edit own ticket while it is still Open/Assigned.

### Support agent
- **My Queue** ordered by SLA deadline with *Assigned / Due soon / Overdue / Resolved* metrics and quick actions (open · change status · reply).
- Availability toggle ("Away" agents are skipped by auto-assignment).
- **Assigned Tickets** history with SLA filters, and an **Unassigned Queue** to claim open tickets.
- Ticket workspace: public replies, clearly labelled **internal notes**, status / priority / category controls, SLA panel.
- **Knowledge / Help** playbooks plus the live SLA target table.

### Administrator
- **Dashboard**: total / open / unassigned / overdue / resolved counts, average resolution time, SLA compliance, ticket volume by status, priority distribution, agent workload, latest tickets.
- **All Tickets**: global search, every filter (status, priority, category, assignee, SLA state), sorting, pagination and inline assignment.
- Assign / reassign / **auto-assign by workload** from the ticket workspace.
- **Agents**: workload, resolved count, availability toggle, activate / deactivate.
- **Users**: create accounts with any role (controlled provisioning), edit name / department / role, activate / deactivate.
- **Categories**: create, edit, enable / disable (with ticket counts).
- **SLA Monitor**: live response and resolution deadlines, remaining time, breached state, filters by state / priority / agent.
- **Reports**: clearly labelled date range (presets or custom), created vs. resolved trend, resolution-time trend, workload per agent, SLA compliance by priority and agent, category breakdown, CSV export.
- **Settings**: SLA targets per priority and the auto-assignment switch.

### Everyone
- Public landing page (`/`) with features, workflow, roles, FAQ and sign-up calls to action; signed-in users go straight to their workspace.
- In-app notifications (bell with unread badge + full page) for assignments, replies, status and priority changes.
- Profile and password change.
- Responsive layout: persistent sidebar on desktop, collapsible sidebar, drawer navigation and stacked ticket cards on mobile.
- Loading, empty, error, success and populated states on every data-driven screen.

## Technology stack

| Layer | Technology | Why |
| --- | --- | --- |
| Frontend | **React 19**, **Vite** | Component-based UI with fast dev server and builds |
| Routing | **React Router** | Client-side routing with role-guarded route trees |
| Styling | **Tailwind CSS v4** | Design tokens following the provided reference design (cream / sand / olive palette, Satoshi + Instrument Serif) |
| Server state | **TanStack Query** | Caching, loading states and refetching after mutations |
| HTTP | **Axios** | One central client with auth header and 401 handling |
| Charts | **Recharts** | Dashboard and report visualisations from API data |
| Validation | **Zod** | Request validation on the server and instant form feedback in the client |
| Backend | **Node.js**, **Express 5** | REST API, middleware, native async error handling |
| Database | **MongoDB**, **Mongoose** | Schemas, validation, indexes and aggregations |
| Auth | **JWT**, **bcrypt** (`bcryptjs`) | Stateless tokens; passwords hashed with 12 salt rounds |
| Hardening | `helmet`, `cors`, `express-rate-limit` | Security headers, allowed origins, brute-force protection |
| Uploads | `multer` | Validated attachment storage with random file names |
| Testing | `node:test`, `supertest`, `mongodb-memory-server`, Postman | Integration tests against a real (in-memory) MongoDB |

## Architecture

```mermaid
flowchart LR
  subgraph Browser["React SPA (frontend/)"]
    UI[Pages & components] --> Q[TanStack Query hooks]
    Q --> AX[Axios client<br/>Bearer JWT]
  end
  AX -- "REST /api" --> R
  subgraph API["Express API (backend/)"]
    R[routes] --> M[middleware<br/>authenticate · authorize · validate]
    M --> C[controllers]
    C --> S[services<br/>tickets · assignment · SLA · notifications · reports]
    S --> MD[Mongoose models]
  end
  MD --> DB[(MongoDB)]
```

The backend uses a layered MVC-style structure: **routes** map URLs to middleware and controllers; **controllers** read the request and send the response; **services** hold the business rules (access checks, transitions, assignment, SLA); **models** define schemas and indexes. The frontend never makes permission decisions — it hides what a role cannot use, but the API independently verifies identity, role and ticket access on every request.

```
resolvehub/
├── backend/
│   ├── src/
│   │   ├── config/        # env loading, MongoDB connection
│   │   ├── models/        # User, Ticket, Comment, Category, ActivityLog, Notification, Setting, Counter
│   │   ├── routes/        # auth, tickets, dashboard, users, categories, settings, notifications, reports, sla
│   │   ├── controllers/   # HTTP request/response handlers
│   │   ├── services/      # ticket rules, assignment, SLA, notifications, dashboards, reports
│   │   ├── middleware/    # JWT auth, role checks, Zod validation, uploads, error handler
│   │   ├── validators/    # Zod request schemas
│   │   ├── utils/         # constants, ApiError, helpers
│   │   ├── app.js         # Express app factory
│   │   └── server.js      # entry point
│   ├── scripts/           # seed data, seed CLI, in-memory demo server
│   ├── tests/             # integration tests
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/           # App providers, router, route guards
│   │   ├── components/    # common/, layout/, tickets/, dashboard/
│   │   ├── features/      # auth/, tickets/, comments/, users/, notifications/
│   │   ├── layouts/       # AppLayout (role-aware shell), AuthLayout, navigation config
│   │   ├── pages/         # auth/, employee/, agent/, admin/, shared/, NotFound
│   │   ├── services/      # Axios client and API functions
│   │   ├── context/       # AuthContext, ToastContext
│   │   ├── hooks/         # TanStack Query hooks and utilities
│   │   ├── utils/         # constants, formatting, error helpers
│   │   └── styles/        # Tailwind + design tokens
│   └── .env.example
├── docs/                  # screenshots, TESTING.md, CODE0_USAGE.md, Postman collection
└── package.json           # convenience scripts for the whole repo
```

## Database design

```mermaid
erDiagram
  USER ||--o{ TICKET : "creates (createdBy)"
  USER ||--o{ TICKET : "is assigned (assignedTo)"
  CATEGORY ||--o{ TICKET : classifies
  TICKET ||--o{ COMMENT : has
  USER ||--o{ COMMENT : writes
  TICKET ||--o{ ACTIVITY_LOG : records
  USER ||--o{ NOTIFICATION : receives
  TICKET ||--o{ NOTIFICATION : about
```

| Collection | Key fields | Notes |
| --- | --- | --- |
| `users` | name, email (unique), passwordHash (never selected/returned), role, department, isActive, isAvailable, lastAssignedAt | Index on role/isActive/isAvailable for assignment |
| `tickets` | ticketNumber (RH-1001…), title, description, category, priority, status, createdBy, assignedTo, assignedAt, responseDeadline, resolutionDeadline, firstResponseAt, resolvedAt, closedAt, attachments | Indexes on createdBy, assignedTo+status, status+priority, status+resolutionDeadline, createdAt, resolvedAt, category |
| `comments` | ticket, author, message, isInternal | `isInternal` notes are filtered out of employee responses |
| `categories` | name (unique, case-insensitive), description, isActive | Disabled categories stay on old tickets |
| `activitylogs` | ticket, performedBy (null = system), action, previousValue, newValue, isInternal | Append-only: update/delete hooks throw |
| `notifications` | recipient, ticket, type, message, isRead | Index on recipient + isRead + createdAt |
| `settings` | sla (per priority), autoAssign | Single `global` document |
| `counters` | seq | Atomic sequence for ticket numbers |

## Business rules

### Statuses and transitions
`Open → Assigned → In Progress ⇄ On Hold → Resolved → Closed`

| From | Allowed to |
| --- | --- |
| Open | In Progress, On Hold, Closed (admin cancel) — *Assigned only via assignment* |
| Assigned | In Progress, On Hold, Resolved |
| In Progress | On Hold, Resolved |
| On Hold | In Progress, Resolved |
| Resolved | Closed, In Progress (reopen) |
| Closed | — (final, no further replies) |

Who may change status: the **assigned agent** (any valid transition except Closed), the **admin** (any valid transition), and the **requester** only for *Resolved → Closed* (confirm fix) or *Resolved → In Progress* (reopen). In Progress / On Hold / Resolved require an assignee. The backend sets `resolvedAt` / `closedAt` and clears `resolvedAt` on reopen.

### Workload-based assignment
1. **Eligible agents**: role `agent`, `isActive` and `isAvailable`.
2. **Active workload**: tickets in *Open, Assigned, In Progress, On Hold* (Resolved and Closed excluded).
3. The agent with the **fewest active tickets** wins; ties go to the agent whose `lastAssignedAt` is oldest (never assigned first), then to the lowest user id (stable).
4. Workload is recomputed at assignment time and the ticket update is **conditional on its current assignee**, so two concurrent assignments cannot silently overwrite each other (the loser gets `409`).
5. Auto-assignment runs on ticket creation when enabled in Settings; admins can also trigger it per ticket. If nobody is eligible the ticket stays *Open* and admins are notified.

### SLA
- Targets are configurable per priority. Defaults (demonstration values, not an industry standard):

  | Priority | First response | Resolution |
  | --- | --- | --- |
  | Critical | 30 min | 2 h |
  | High | 1 h | 4 h |
  | Medium | 2 h | 8 h |
  | Low | 4 h | 24 h |

- Deadlines are stored on the ticket at creation using **calendar hours** and recalculated when priority changes.
- The response clock stops at the first staff public reply or when the ticket moves to In Progress; the resolution clock stops at Resolved (or Closed).
- A running clock is **due soon** in the last 25% of its window and **breached** after the deadline. Completed clocks are **met** or **missed**.

### Internal notes
Agents and admins can add notes marked internal. The API filters them (and their activity entries) out of every employee-facing response, and rejects attempts by employees to create them.

### Notifications
Created for: new unassigned tickets (admins), assignment (agent + requester), status changes, public replies and priority changes (requester and assignee), internal notes (assignee). The actor never notifies themselves.

## Getting started

### Prerequisites
- **Node.js 20+** (developed on Node 24) and npm
- **MongoDB 6+** — local install or a free MongoDB Atlas cluster. *(Not needed for the quick demo.)*

### Option A — Quick demo (no MongoDB needed)

```bash
git clone https://github.com/Hari06om/ResolveHub.git
cd ResolveHub
npm run install:all
cp frontend/.env.example frontend/.env
npm run dev:demo
```

Open **http://localhost:5173** and use the one-click demo accounts. `dev:demo` starts an in-memory MongoDB, seeds realistic data and runs the API on port 5050 and the web app on port 5173. Data resets when the process stops. The first run downloads a MongoDB binary (~100 MB).

### Option B — Full setup with your own MongoDB

```bash
npm run install:all
cp backend/.env.example backend/.env      # set MONGO_URI and a long JWT_SECRET
cp frontend/.env.example frontend/.env
npm run seed                               # optional: wipe and load demo data
npm run dev                                # API on :5050, web app on :5173
```

Run the parts separately if you prefer:

```bash
cd backend  && npm run dev      # or: npm start
cd frontend && npm run dev
```

### Production build

```bash
cd frontend && npm run build    # static files in frontend/dist
cd backend  && NODE_ENV=production npm start
```

Serve `frontend/dist` from any static host, set `VITE_API_URL` to the API's public URL at build time, and add that frontend origin to `CLIENT_URL`.

### Useful scripts (repository root)

| Script | What it does |
| --- | --- |
| `npm run install:all` | Install root, backend and frontend dependencies |
| `npm run dev:demo` | In-memory MongoDB + seeded data + API + web app |
| `npm run dev` | API (needs `backend/.env`) + web app with hot reload |
| `npm run seed` | Drop the configured database and load demo data |
| `npm test` | Backend integration tests |
| `npm run lint` | Lint the frontend |
| `npm run build` | Production build of the frontend |

## Environment variables

Only `.env.example` files are committed. Real secrets never go into the frontend — anything prefixed `VITE_` ends up in public JavaScript.

**backend/.env**

| Variable | Example | Description |
| --- | --- | --- |
| `NODE_ENV` | `development` | `production` hides stack traces |
| `PORT` | `5050` | API port (5050 because macOS reserves 5000 for AirPlay) |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/resolvehub` | MongoDB connection string |
| `JWT_SECRET` | *(64+ random characters)* | Token signing secret, minimum 32 characters |
| `JWT_EXPIRES_IN` | `1d` | Token lifetime |
| `AUTH_RATE_LIMIT` | `20` | Login/register attempts per IP per 15 minutes |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `UPLOAD_DIR` | `uploads` | Attachment directory (relative to `backend/`) |
| `MAX_UPLOAD_MB` | `5` | Attachment size limit |

**frontend/.env**

| Variable | Example | Description |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | API base URL (`/api` uses the Vite dev proxy) |
| `VITE_PROXY_TARGET` | `http://localhost:5050` | Where the dev server proxies `/api` |
| `VITE_SHOW_DEMO_ACCOUNTS` | `true` | Show one-click demo logins (set `false` for real deployments) |

## Demo accounts

These test accounts are created by the seed scripts only (`npm run seed`, `npm run dev:demo`). They are intentionally public demo credentials — do not seed them into a real deployment.

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@resolvehub.dev | Admin@123 |
| Agent | jordan@resolvehub.dev (also sam@, priya@) | Agent@123 |
| Employee | alex@resolvehub.dev (also taylor@, riley@) | Employee@123 |

Public registration always creates an **employee**; agents and admins are provisioned by an admin.

## API reference

All endpoints are prefixed with `/api`. Protected endpoints need `Authorization: Bearer <token>`. Errors are JSON: `{ "message": "...", "details": [{ "field", "message" }] }`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public (rate-limited) | Register an employee account |
| POST | `/auth/login` | Public (rate-limited) | Returns `{ token, user }` |
| GET | `/auth/me` | Any role | Current user's safe profile |
| PATCH | `/auth/me` | Any role | Update name/department (agents: availability) |
| PATCH | `/auth/me/password` | Any role | Change password (requires current password) |
| GET | `/tickets` | Role-scoped | List with `search, status, priority, category, assignedTo, scope, sla, sort, page, limit` |
| POST | `/tickets` | Employee | Create (multipart; optional `attachment`) — auto-assigns if enabled |
| GET | `/tickets/:id` | Requester, assignee, admin | Ticket + comments + activity + permissions (internal notes filtered for employees) |
| PATCH | `/tickets/:id` | Role/field-checked | Update title/description/category/priority; priority recalculates SLA |
| PATCH | `/tickets/:id/assign` | Admin | `{ agentId }` or `{ auto: true }` |
| PATCH | `/tickets/:id/claim` | Agent | Self-assign an unassigned Open ticket |
| PATCH | `/tickets/:id/status` | Transition-checked | `{ status }` |
| POST | `/tickets/:id/comments` | Requester, assignee, admin | `{ message, isInternal }` (internal: staff only) |
| GET | `/tickets/:id/attachments/:attachmentId` | Ticket access | Download an attachment |
| GET | `/dashboard/:role` | Matching role | Role-specific metrics |
| GET | `/sla` | Admin | SLA monitor (`state, priority, agent, page`) |
| GET | `/reports` | Admin | Report for `from`/`to` (UTC, ≤ 366 days) |
| GET/POST/PATCH | `/users`, `/users/agents`, `/users/:id` | Admin | User management and agent workload |
| GET/POST/PATCH | `/categories`, `/categories/:id` | Read: any; write: admin | Category management |
| GET/PUT | `/settings` | Read: any; write: admin | SLA targets and auto-assignment |
| GET/PATCH | `/notifications`, `/notifications/:id/read`, `/notifications/read-all` | Owner | In-app notifications |
| GET | `/health` | Public | Health check |

A ready-to-run Postman collection is in [`docs/postman/ResolveHub.postman_collection.json`](docs/postman/ResolveHub.postman_collection.json).

## Testing

```bash
npm test            # 43 backend integration tests (in-memory MongoDB, no setup needed)
npm run lint        # frontend lint
npm run build       # frontend production build
```

The automated suite covers authentication, authorisation (including cross-employee and cross-agent access), the full incident workflow, assignment (lowest workload, ineligible agents, tie-breaking), SLA calculation and boundaries, data integrity, attachments, admin features and error handling. The Postman collection (39 requests, 10 assertions) and a scripted browser walkthrough of the complete workflow were also run.

See **[docs/TESTING.md](docs/TESTING.md)** for the full list of test cases and results.

## Screenshots

| | |
| --- | --- |
| ![Landing](docs/screenshots/00-landing.png) **Landing page** | ![Landing features](docs/screenshots/00-landing-features.png) **Landing — features** |
| ![Login](docs/screenshots/01-login.png) **Login** | ![Employee dashboard](docs/screenshots/02-employee-dashboard.png) **Employee overview** |
| ![Create ticket](docs/screenshots/03-create-ticket.png) **Create ticket** | ![My tickets](docs/screenshots/04-my-tickets.png) **My tickets** |
| ![Agent queue](docs/screenshots/10-agent-queue.png) **Agent queue** | ![Ticket workspace](docs/screenshots/11-agent-ticket-detail.png) **Agent ticket workspace with internal note** |
| ![Employee view](docs/screenshots/12-employee-resolved-ticket.png) **Employee view: no internal notes, confirm fix** | ![All tickets](docs/screenshots/06-admin-all-tickets.png) **All tickets with inline assignment** |
| ![SLA monitor](docs/screenshots/07-sla-monitor.png) **SLA monitor** | ![Reports](docs/screenshots/08-reports.png) **Reports** |
| ![Agents](docs/screenshots/09-agents.png) **Agent management** | ![Mobile](docs/screenshots/13-mobile-dashboard.png) **Mobile layout** |

## Security

- Passwords hashed with bcrypt (12 rounds); hashes are `select: false` and stripped from every JSON response.
- JWT verified on every protected request, and the user is **reloaded from the database** each time, so deactivation or a role change applies immediately.
- Role checks (`authorize`) on routes plus **ownership/assignment checks** in the service layer for every ticket action; the requested dashboard role must match the caller's role.
- Employee ticket queries are always scoped to the signed-in employee; query parameters cannot widen a role's scope.
- Internal notes and their activity entries are filtered on the server for employees.
- Zod validation for every body, query string and route id (strict schemas reject unknown fields such as a self-assigned `role`).
- Same error message for unknown email and wrong password; rate limiting on login and registration.
- `helmet` security headers, CORS restricted to `CLIENT_URL`, 100 kB JSON body limit, no `x-powered-by`.
- Attachments: type allow-list, size limit, random server-side file names, downloads only after a ticket access check.
- Central error handler: safe client messages, no stack traces in production.
- Secrets live only in `backend/.env`; the frontend env holds no secrets.

## Design decisions

These are the judgement calls made where the specification left room:

1. **Folder names**: the UI guide's `frontend/` + `backend/` layout was used (the development report's `client/` + `server/` is equivalent).
2. **Agent access to unassigned tickets**: the UI guide lists an *Unassigned Queue* for agents, so agents can view unassigned **Open** tickets and **claim** them (self-assignment only). Assigning to someone else remains admin-only.
3. **Closing tickets**: agents resolve; the requester confirms (close) or reopens; admins can close any ticket. This keeps the requester in the loop as described in the workflow.
4. **Employee edits**: requesters can edit their ticket only while it is Open or Assigned; agents can change priority/category on their tickets; admins can edit all fields.
5. **Users page**: added next to *Agents* because the report requires admins to "manage users"; *Agents* focuses on workload and availability.
6. **Token storage**: the JWT is stored in `localStorage` and sent as a Bearer header (simple, CSRF-immune). The trade-off is XSS exposure; React's escaping, no `dangerouslySetInnerHTML`, and strict headers mitigate it. HttpOnly cookies would be the next step.
7. **Port 5050**: macOS uses port 5000 for AirPlay Receiver.
8. **Reports** are computed in UTC and labelled as such.
9. **Seed data** gives every screen realistic persisted data; all dashboard numbers come from the API, never hard-coded values.
10. **Visual design** follows the supplied reference HTML (a Framer/Frameblox landing template): its palette (cream `#FFF8ED`, sand `#F2E8D8`, tan `#BDAC93`, olive `#5A694E`, mint `#E6FFD1`), Satoshi headings with Instrument Serif accents, 30px filled cards, black pill buttons with an arrow chip, pill inputs, FAQ accordion and black footer. The template's photos, marketing copy and branding were **not** reused: the landing page uses ResolveHub's own copy and screenshots of the app. Satoshi is loaded from Fontshare (free licence) and Instrument Serif (SIL OFL) is bundled via `@fontsource`. The reference has no dashboard screens, so the app shell (sidebar, tables, forms, charts) applies the same design system to the role workspaces.

## Known limitations and future work

- SLA uses **calendar hours** (no business-hours calendar or holidays), and the clock is not paused while On Hold.
- Changing SLA targets does not retroactively change existing deadlines (only new tickets and priority changes).
- Notifications are in-app with 30-second polling; no email or WebSocket push yet.
- One attachment per ticket at creation; attachments are stored on local disk (use object storage such as S3 in production).
- Activity logs are append-only at the application level (not cryptographically immutable).
- Single organisation (no multi-tenancy); search uses regular expressions (a text index or Atlas Search would scale better).
- Future enhancements: email notifications, real-time updates, business-hours SLA calendars, SLA pause on hold, bulk actions, audit export.

## Code0 usage

The assessment asks for a record of 3–5 development activities done with the **Code0** VS Code extension. Use [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md) to document only activities actually performed with Code0, including what was accepted, changed and independently verified.

## License

MIT
