# CompeteHub Frontend

React + Vite frontend for **CompeteHub**, a university competition and opportunities platform (CSC-490 Cloud Computing project, Bahria University Karachi).

Students discover, save and track competitions and keep a portfolio of achievements. Organizers submit competitions. Admins review and approve them.

## Tech stack

React 19, Vite, JavaScript, Bootstrap 5 + custom CSS, React Router DOM, Axios, React Icons.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
cd frontend
npm install
cp .env.example .env      # on Windows PowerShell: Copy-Item .env.example .env
npm run dev               # http://localhost:5173
```

Restart the dev server whenever you change `.env`.

## Scripts

| Command                 | What it does                                                               |
| ----------------------- | -------------------------------------------------------------------------- |
| `npm run dev`           | Start the dev server                                                       |
| `npm run build`         | Production build into `dist/`                                              |
| `npm run preview`       | Serve the production build locally                                         |
| `npm run lint`          | Run ESLint                                                                 |
| `npm run check:imports` | Check that import paths match file names exactly (Linux is case-sensitive) |

## Environment variables

| Variable            | Meaning                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `VITE_API_BASE_URL` | Backend API base URL, e.g. `http://localhost:5000/api`                                     |
| `VITE_USE_MOCK`     | `true` = use built-in mock data (no backend needed). Anything else = call the real backend |

Never put secrets (AWS keys, database credentials, JWT secrets) in any `VITE_` variable. Everything starting with `VITE_` is visible to anyone using the site. Do not commit `.env`.

## Mock mode vs real mode

Every service has a mock and a real implementation behind one switch:

```text
src/services/authService.js        <- the switch (imported by pages)
src/services/authService.mock.js   <- localStorage mock data
src/services/authService.real.js   <- Axios calls to the backend
```

To connect the real backend: check that `GET /api/health` works, set `VITE_USE_MOCK=false`, restart, and compare any problems against `API_CONTRACT.md`. Fix response-shape differences in the `*.real.js` files, not in the pages.

### Demo accounts (mock mode only)

| Role      | Email              | Password     |
| --------- | ------------------ | ------------ |
| Student   | student@demo.com   | Student123   |
| Organizer | organizer@demo.com | Organizer123 |
| Admin     | admin@demo.com     | Admin123     |

Reset all mock data: run `localStorage.clear()` in the browser console and refresh.

## Roles and routes

| Role      | Pages                                                                                                       |
| --------- | ----------------------------------------------------------------------------------------------------------- |
| Public    | `/login`, `/register`, `/forgot-password`, `/reset-password`                                                |
| Student   | `/student/dashboard`, `browse`, `competitions/:id`, `recommended`, `saved`, `registrations`, `achievements` |
| Organizer | `/organizer/dashboard`, `submit`, `submissions`, `submissions/:id/edit`                                     |
| Admin     | `/admin/dashboard`, `competitions`, `competitions/:id/edit`, `review`                                       |

## Project structure

```text
src/
  components/   reusable UI (cards, forms, modal, route guards, ...)
  layouts/      Auth / Student / Organizer / Admin page frames
  pages/        auth/, student/, organizer/, admin/, NotFound
  services/     API layer (switch + mock + real)
  context/      AuthContext (login state)
  hooks/        useAuth, useAsyncData, useSavedIds
  config/       env, constants, sidebar links
  mock/         temporary mock data
  utils/        validators, dates, storage, file helpers
  styles/       global, components, dashboard, auth CSS
```

## Known limitations

- Route protection in React only controls what users **see**. The backend must enforce roles on every endpoint.
- The login token is kept in `localStorage` (simple, but exposed if the site has an XSS bug; httpOnly cookies are safer).
- Mock mode data lives in one browser only. Forgot/reset password does not send real email until the backend (SNS) is connected.
- Notifications show backend data but have no "mark as read" yet (not in API contract v1).
- Mock data and demo passwords are still bundled in the JavaScript. Remove them before a real production deployment.
- Hosting as a static site (S3/CloudFront) needs a fallback that serves `index.html` for unknown paths, otherwise refreshing a deep link gives a 404.

## API

See [`API_CONTRACT.md`](./API_CONTRACT.md) for every endpoint and data shape.
