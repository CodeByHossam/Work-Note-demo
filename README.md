# Work Note — Work Demo

A **standalone, static frontend demo** of the Work Note MERN application, prepared for a Creova House portfolio profile.

Everything runs in the browser. There is **no server, no database, no API calls, and no external network requests**. All data lives in `localStorage` and survives a refresh.

> The original `Work-Note` project was left untouched. This repository is a copy of it, renamed and converted into a browser-only demo. The backend and database folders have been removed from this demo entirely; no server code is included.

---

## Screenshots

| Dashboard | Tasks |
| --- | --- |
| ![Work Note dashboard](docs/screenshots/home.png) | ![Tasks list](docs/screenshots/notes.png) |

| Create / edit task | Users |
| --- | --- |
| ![Task form](docs/screenshots/note-form.png) | ![Users page](docs/screenshots/users.png) |

---

## Quick start

```bash
cd client
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`). No environment variables, database, or backend service are needed.

### Production build

```bash
cd client
npm run build
npm run lint
```

The optimized static site is written to `client/dist/`.

### Serving the static build

```bash
cd client
npm run preview
```

`npm run preview` serves `dist/` at `http://localhost:4173` and includes the SPA fallback needed for direct links such as `/notes/new`.

Any static host works too (Netlify, Vercel, GitHub Pages with an SPA rewrite, Nginx, etc.). Configure the host to serve `index.html` for unknown paths so React Router can handle them.

---

## Demo behaviour

- On first load, demo data is seeded into `localStorage` from `client/src/data/seed.json`.
- The app **auto-logs in as the seeded admin** (`Admin User`) so every page is immediately reachable. There are no route guards.
- A persistent **Demo user** dropdown sits in the upper-right corner below the nav bar. It switches the local session between every seeded account and returns to the `/` dashboard.
- Every storage operation is asynchronous and simulated with a **200–300 ms delay**, using the same response shape the UI expects without any network requests.
- Errors are surfaced with toast notifications.
- A dismissible **Demo Mode** banner and a **Demo Mode** badge in the header make it clear this is a frontend-only showcase.
- The profile menu contains **Reset Demo Data**, which restores the original 12 notes, 8 users, and admin session.
- `Login` and `Register` still work as interactive demos and write the new session/user to `localStorage`.

### Demo credentials

| Name | Role | Email | Password |
| --- | --- | --- | --- |
| Admin User (auto-login) | admin | `admin@example.com` | `Admin123` |
| Ahmed Ali | employee | `ahmed@example.com` | `User123` |
| Mohamed Hassan | employee | `mohamed@example.com` | `User123` |
| Sara Ahmed | employee | `sara@example.com` | `User123` |
| Omar Khaled | employee | `omar@example.com` | `User123` |
| Laila Ibrahim | employee | `laila@example.com` | `User123` |
| Youssef Adel | employee | `youssef@example.com` | `User123` |
| Mariam Nour | admin | `mariam@example.com` | `User123` |

All seeded accounts use the same `/` dashboard; admins also see the **Team Members** panel. Registration creates an `employee` account with a minimum 6-character password.

---

## Routes and features

| Route | What it demonstrates |
| --- | --- |
| `/` | Dashboard with live stats, team panel, and recent tasks |
| `/notes` | Paginated, searchable task list; delete with confirmation |
| `/notes/new` | Create a task and assign it to a team member |
| `/notes/edit/:id` | Edit title, description, assignee, and status |
| `/login` | Demo login against local users |
| `/register` | Demo account creation stored locally |
| `/users` | Searchable user list with add / edit / delete |

Notes support `pending`, `started`, and `completed` states. Users support `admin` and `employee` roles.

---

## How it is built

### Tech stack

- React 19 + Vite 8
- React Router 7
- Lucide React icons
- Plain CSS (original Work Note styles preserved)
- `localStorage` as the only persistence layer

Redux Toolkit / RTK Query and Axios were intentionally removed; no HTTP client remains.

### Key files

```text
client/
├── public/
│   ├── avatar.png              # bundled demo admin avatar
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── context/
│   │   ├── AuthContext.jsx     # local session, login/register/logout/switch/reset
│   │   └── ToastContext.jsx    # success/error notifications
│   ├── data/
│   │   └── seed.json           # admin, users, notes, recent tasks
│   ├── services/
│   │   └── storage.js          # async localStorage CRUD + response envelopes
│   ├── components/
│   │   ├── DemoBanner.jsx
│   │   ├── DemoUserSwitcher.jsx# persistent seeded-user dropdown
│   │   └── Header.jsx          # nav, avatar, badge, profile menu, reset
│   ├── features/
│   │   ├── notes/              # list, card, form
│   │   └── users/              # list, card, team panel
│   ├── pages/
│   ├── router/Router.jsx       # original routes, unchanged
│   └── styles/demo.css         # demo-only styling
└── package.json                # name: work-note-demo
```

`client/src/services/storage.js` returns a consistent response shape (`{ isSuccess, data, total, message }`) and hydrates `creator` / `assignedTo` from users, so the UI behaves like the real application without a server.

### localStorage keys

| Key | Contents |
| --- | --- |
| `workNoteDemo.notes` | Task records |
| `workNoteDemo.users` | Users (demo passwords included — see security note) |
| `workNoteDemo.recentTasks` | Dashboard recent tasks |
| `workNoteDemo.session` | Current demo session |
| `workNoteDemo.bannerDismissed` | Whether the demo banner was closed |
| `workNoteDemo.seedVersion` | Seed version marker |

Clear these keys (or use **Reset Demo Data**) to start over.

---

## Verification performed

- `npm run lint` — clean.
- `npm run build` — successful static build.
- Served `client/dist/` with `npm run preview` and clicked through every route.
- Created, edited, searched, paginated, and deleted a task; confirmed `localStorage` updates and persistence after reload.
- Created, edited, searched, and deleted a user; confirmed `localStorage` updates.
- Tested login, registration, logout, and **Reset Demo Data**.
- Switched through all eight seeded users with the persistent dropdown and signed in as each one through `/login`; verified the session, `/` dashboard, and admin-only team panel.
- Verified the selector at desktop and mobile widths: it sits below the header/banner, shows all eight accounts, and hides its label on narrow screens without overlapping the nav.
- Browser network log contained only requests to the local static host (`document`, `script`, `stylesheet`, `image`). No `fetch`, `xhr`, websocket, or third-party requests; console had no errors.

---

## Demo-only security note

This is a portfolio demo, not a production application. Passwords are stored in plain text in `localStorage`, and authentication is simulated. Do not use real credentials, and do not deploy this build where sensitive data is expected. The original MERN project should be used for any real authentication or persistence needs.

---

## Original project

The original MERN project remains untouched in the sibling `Work-Note` folder. It is not required to run this demo.
