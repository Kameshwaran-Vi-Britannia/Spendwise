# SpendWise: Expense and Budget Tracker

A production-style front-end capstone: a personal expense and budget tracker
with simulated authentication, an interactive expense catalog, full CRUD and
persistent state. Plain HTML, CSS and ES6 modules. No frameworks, no build step.

**Live demo:** TODO add your Netlify link here
**Source:** this repository

> Note: this is a front-end capstone. Authentication is simulated and data is
> stored in the browser (`localStorage`) instead of a backend, so each person
> sees only their own data on their own device.

## Screenshots

| Login | Dashboard (desktop) |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Dashboard](docs/screenshots/02-dashboard-desktop.png) |

| Dashboard (mobile) | Editing an expense |
|---|---|
| ![Mobile dashboard](docs/screenshots/03-dashboard-mobile.png) | ![Edit expense](docs/screenshots/04-edit-mobile.png) |

## Feature highlights

- **Authentication simulation:** create an account and log in. Passwords are salted and hashed with SHA-256 (Web Crypto) before they are stored, sessions survive a refresh, and each user's data is isolated.
- **Dynamic CRUD:** add, edit and delete expenses. Deleting asks for confirmation in an accessible modal dialog.
- **Interactive catalog:** search by title, filter by category tabs, and sort by date or amount, with no page reloads.
- **Budget tracking:** set a monthly budget and see spent, remaining, a progress bar and an over-budget warning.
- **Insights:** per-category spending bars for the selected month.
- **Persistent state:** expenses, budget and session are saved in `localStorage`.
- **Export:** download the visible expenses as CSV, with protection against spreadsheet formula injection.
- **Responsive and accessible:** mobile-first layout with no horizontal scroll, labelled forms, `aria-live` status messages, visible focus outlines, skip link, light and dark themes.

## Architecture

```mermaid
flowchart TD
    UI[index.html + style.css] --> APP[app.js<br/>controller]
    APP --> AUTH[auth.js<br/>register, login, hashing]
    APP --> VIEW[ui.js<br/>rendering helpers]
    APP --> STORE[store.js<br/>localStorage access]
    AUTH --> STORE
    STORE --> LS[(Browser localStorage<br/>users, session, expenses, budget)]
```

| File | Responsibility |
|---|---|
| `index.html` | Page structure: auth view, app view, delete dialog |
| `style.css` | Design tokens, layout, light and dark themes |
| `app.js` | Controller: events, state, filtering, CRUD flow |
| `auth.js` | Simulated authentication (register, login, session) |
| `store.js` | All persistence, wrapped in safe `try/catch` |
| `ui.js` | Rendering helpers, currency formatting, CSV export |

Data flow: the user acts on the page, `app.js` updates its state, `store.js`
saves it, and `ui.js` redraws only the parts that changed. API-style text is
always written with `textContent`, never `innerHTML`.

## Setup

Requires only a modern browser.

```bash
git clone https://github.com/Kameshwaran-Vi-Britannia/expense-budget-tracker.git
cd expense-budget-tracker
python3 -m http.server 8000
```

Open http://localhost:8000. ES modules and Web Crypto need `http://localhost`
or HTTPS, so opening the file directly will not work.

## Deployment

Deployed on Netlify as a static site: no build command, publish directory is
the repository root. Every push to `main` redeploys automatically.

## Testing performed

Automated browser checks covered: registration validation, wrong-password
error, login, add, edit, delete with confirm and cancel, search, category
filter, sorting, budget and over-budget message, persistence after reload,
data isolation between two users, and no horizontal scroll at 320, 768 and 1440 px.

## Possible next steps

- Replace `localStorage` with a real backend and database
- Server-side authentication with sessions or JWT
- Monthly charts and recurring expenses
