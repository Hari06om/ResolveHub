# Testing

ResolveHub was tested at three levels: automated backend integration tests, a Postman collection, and a scripted browser walkthrough of the full workflow in Chromium. This file lists the test cases and the results of the last run.

## 1. Automated integration tests (backend)

```bash
npm test        # from the repository root, or: cd backend && npm test
```

- Runner: Node's built-in `node:test` with `supertest`.
- Database: a real MongoDB started in memory by `mongodb-memory-server`, so no setup is needed. The first run downloads the MongoDB binary.
- **Result of the last run: 43 tests, 43 passed, 0 failed.**

### Coverage against the testing plan (development report §10)

| Area | Test cases | Expected result |
| --- | --- | --- |
| **Authentication** | Register (password is hashed and never returned) · duplicate email → 409 · missing or invalid fields → 400 with field details · valid login · wrong password and unknown email return the same 401 message · no token or invalid token → 401 · deactivated user blocked immediately even with a valid token (login → 403) · profile update and password change · availability toggle limited to agents · self-registering with `role: admin` rejected | Correct responses; no account enumeration; protected routes reject invalid tokens |
| **Authorisation** | Employee cannot view another employee's ticket (403, nothing returned; list scoped to own tickets) · employee cannot add internal notes · agent gets 403 on admin actions (assign, users, reports, settings, categories) · agent cannot view or change another agent's ticket · only employees can create tickets · employee cannot view the admin dashboard | Request denied; no unauthorised data returned |
| **Incident workflow** | Full flow: employee creates → admin assigns → agent sets In Progress, replies, adds an internal note, resolves → employee sees the status but not the note → employee closes → timeline holds every key action → notifications sent · closed ticket rejects replies · valid and invalid status transitions · requester reopens a resolved ticket · role-specific editable fields | State changes persist and appear in the history |
| **Assignment** | Lowest active workload wins (resolved tickets don't count) · deactivated and unavailable agents skipped · tie-break by oldest `lastAssignedAt`, then by id · nobody eligible → ticket stays Open and admins are notified · admin auto-assign · resolved tickets can't be reassigned · assigning to a non-agent rejected · agent claims an unassigned ticket; a second claim is blocked | Eligible agent with the lowest active workload is selected |
| **SLA** | Deadlines computed from calendar-hour targets · new targets apply to new tickets; invalid targets (resolution < response) rejected · clock state at boundaries (on track → due soon at 75% elapsed → breached 1 s after the deadline; met/missed when completed) · priority change recalculates deadlines · overdue tickets appear in the admin dashboard, the SLA monitor and `?sla=breached` | Deadlines and breach status follow the configured rules |
| **Data integrity** | Malformed id → 400 · unknown id → 404 · unknown or inactive category rejected · empty title rejected · duplicate category name (case-insensitive) → 409 · attachment type allow-list · activity log is append-only · malformed JSON → 400 · unknown route → JSON 404 | Invalid data rejected; valid records persist |
| **Admin and reporting** | Provision agent, deactivate (login blocked) · last admin protected; no self-deactivation · can't demote an agent who has active tickets · inactive categories hidden from the ticket form · role dashboards reflect persisted data · report range labelled (UTC); reversed range rejected · notifications: list, mark one read (owner only), mark all read · search, multi-value filters, priority sort, pagination | Matches the specification |

The full list of test names appears in the runner output; the files are under `backend/tests/`.

## 2. Postman collection

Collection file: [`docs/postman/ResolveHub.postman_collection.json`](postman/ResolveHub.postman_collection.json).

1. Start the API with seeded data: `npm run dev:demo`.
2. Import the collection into Postman (`baseUrl` defaults to `http://localhost:5050/api`).
3. Run the **Auth** folder first; the login requests save a token for each role. Then run the remaining folders in order.

It runs headlessly too: `npx newman run docs/postman/ResolveHub.postman_collection.json`.

**Result of the last run (Newman): 39 requests, 10 assertions, 0 failures.** The assertions cover a wrong password (401), a request with no token (401), an agent trying to assign (403), an employee trying to post an internal note (403), the employee's ticket view containing no internal notes, and an employee requesting the admin dashboard (403).

## 3. Browser walkthrough (end to end)

A Playwright script drove the real UI (Vite dev server + API) in Chromium. Every step below passed in the last run.

| # | Step | Verified |
| --- | --- | --- |
| 1 | Submit an empty login form, then a wrong password | Field-level validation; API error "Invalid email or password." shown |
| 2 | Employee signs in (demo button) | Dashboard shows the employee's own counts and recent tickets |
| 3 | Submit an empty Create Ticket form, then a complete one with a `.txt` attachment | Field errors shown; ticket created, auto-assigned, redirected to the detail page |
| 4 | Employee posts a public reply | "Reply sent." toast; message appears in the conversation |
| 5 | Search My Tickets for "docking" | Only matching tickets listed |
| 6 | Admin opens the dashboard | Charts and metrics rendered from API data |
| 7 | Admin reassigns the ticket to Jordan Lee (with confirmation) | Assignment toast; activity shows "reassigned from … to Jordan Lee" |
| 8 | Admin visits All Tickets (unassigned filter), SLA Monitor, Reports, Agents, Settings, Users, Categories | All pages load with data |
| 9 | Agent opens My Queue | The new ticket appears in the work queue |
| 10 | Agent adds an internal note and a public reply, then sets In Progress → Resolved (with confirmation) | Toasts shown; note styled "Internal note · staff only"; timeline updated |
| 11 | Employee reopens the ticket | **The internal note's text is absent from the page and the HTML**; the "resolved" prompt is shown |
| 12 | Employee clicks "Yes, it's fixed" and confirms | Ticket closed; the reply box is replaced by "closed" text |
| 13 | Employee navigates to `/admin/dashboard` | Redirected to their own dashboard |
| 14 | Mobile (390 × 844): dashboard, drawer navigation, My Tickets | Stacked cards, drawer works, no horizontal page overflow |
| 15 | Tablet (820 × 1180): My Tickets | No horizontal page overflow |
| 16 | Landing page (`/`) at 1440 px and 390 px: FAQ accordion, mobile menu with anchor links, "Get started" → `/register` | Accordion toggles, menu opens/closes, navigation works, no horizontal overflow |
| 17 | Focus and error states on inputs (cream and sand surfaces) | 2px black focus ring and 2px error ring present |

The only browser console error was the expected 401 from the deliberate wrong-password attempt in step 1.

A layout check also confirmed that the ticket tables on the list, queue and dashboard pages fit their cards without clipped columns at 1280 px and 1440 px for all three roles (All Tickets, admin dashboard, SLA Monitor, Agents, Users, My Queue, Assigned and Unassigned queues, My Tickets, employee dashboard). Below the `md` breakpoint, tables switch to stacked ticket cards.

## 4. Issues found during testing and fixed

| Issue | Fix |
| --- | --- |
| Unknown `/api/*` routes returned 401 instead of 404: the reports router was mounted at `/` with blanket authentication | Reports and SLA routers mounted at `/reports` and `/sla` |
| Attachment download returned 500 when the upload directory sat inside a dot-folder | Allowed dot-directories for server-built paths; download errors now return 404 |
| A stale debounced search value could overwrite a search entered in the top bar | The URL only updates once the debounced value matches the typed value |
| Port 5000 is occupied by macOS AirPlay Receiver | Default API port changed to 5050 |
| On 1280 px screens, the action columns of some tables were clipped | Lower-priority columns hide progressively; compact assign select |
| Two search inputs shared the accessible name "Search tickets" | Renamed to "Search all tickets" (top bar) and "Search this list" |

## 5. Manual checks you can repeat

- Sign in as **alex@resolvehub.dev** and open any ticket that has internal notes (e.g. "VPN not connecting from hotel network"): only public replies are visible.
- Call `GET /api/tickets/:id` with the employee's token for a ticket owned by **taylor@resolvehub.dev**: the response is 403.
- Turn off auto-assignment in **Settings**, create a ticket as an employee: it stays in the unassigned queue, and admins get a notification.
- Mark an agent as **Away** on the Agents page, then create tickets: that agent is never auto-assigned.
