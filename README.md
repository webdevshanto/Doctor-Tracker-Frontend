# Doctor Tracker — Frontend

Doctor Tracker is a responsive web application for coordinating doctor and patient records. Administrators can manage doctors, patients, and practice analytics; doctors can view their own profile and assigned patients; and patients can manage selected profile details. The Next.js frontend communicates with a separate REST API, which owns authentication, authorization, validation, and data persistence.

## Features

- Cookie-based sign-in, patient registration, sign-out, and forced password changes for temporary doctor accounts.
- Role-aware workspaces for administrators, doctors, and patients.
- Admin dashboard with doctor and patient totals, patients-per-doctor statistics, and date-based charts.
- Doctor directory with create, edit, and delete actions; search, specialization and hospital filters; date filters; and pagination.
- Doctor detail pages with linked patient lists, filters, pagination, and add/remove actions.
- Patient directory with create, edit, delete, detail view, search, condition and doctor filters, date filters, and pagination.
- Doctor workspace showing the doctor's profile and assigned patients.
- Patient workspace for viewing and updating name, age, and phone; email is read-only.
- Responsive layouts, loading and empty states, and visible API error feedback.

## Technology

- Next.js App Router 16 and React 19
- TypeScript 6
- Tailwind CSS 4
- Motion for interface transitions and GSAP for dashboard chart animation
- Separate REST API: Node.js, Express, and MongoDB

## Setup

### Requirements

- Node.js 20 or later
- pnpm 12
- Access to a running Doctor Tracker REST API

### Install and run

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell, `Copy-Item .env.example .env` can be used instead.

3. Start the development server:

   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

During development, the Next.js rewrite in `next.config.ts` proxies `/backend-api/*` to the configured development API destination. To use a different backend, update that rewrite destination. In non-development environments, the frontend uses `NEXT_PUBLIC_API_URL`.

### Environment variables

`.env.example` contains the public API base URL:

```env
NEXT_PUBLIC_API_URL=https://doctor-traker-server.vercel.app/api
```

Set this variable in the deployment platform as well. Include the `/api` prefix. The frontend does not need database credentials or JWT signing secrets; those belong only in the backend environment.

### Production deployment

For Vercel deployments:

1. Set `NEXT_PUBLIC_API_URL` to the deployed API base URL, including `/api`.
2. Configure the backend's `CLIENT_URL` to the exact frontend origin (scheme and hostname), and enable credentialed CORS.
3. Ensure the API session cookie is configured for secure cross-origin requests.
4. Redeploy after changing environment variables.

The browser sends API requests with credentials enabled. Use the same frontend hostname that is allowed by the backend CORS configuration.

### Quality checks

```bash
pnpm lint
pnpm build
```

## System architecture

```text
Browser
  │
  ▼
Next.js App Router
  ├── Pages and role-aware workspace layouts
  ├── React state for forms, filters, and pagination
  └── Shared API client (cookies, query strings, and errors)
       │
       ├── Development: /backend-api/* → Next.js rewrite
       └── Deployment: NEXT_PUBLIC_API_URL
                │
                ▼
       Separate Express REST API
         ├── Authentication and role authorization
         ├── Request validation and API responses
         └── MongoDB persistence and aggregation
```

The frontend renders the home, authentication, admin, doctor, and patient experiences. A shared API client sends JSON requests with cookie credentials, serializes filters and pagination, disables response caching for API calls, and reports HTTP errors. In development, Next.js proxies API requests through a rewrite; in deployment, the browser calls the configured API URL. The backend remains responsible for access control, input validation, and database operations. List screens request server-filtered, paginated results instead of loading entire collections into the browser.

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page and session-aware workspace links |
| `/login` | Sign in |
| `/register` | Create a patient account |
| `/change-password` | Change a password, including a temporary doctor password |
| `/dashboard` | Admin analytics |
| `/doctors` | Admin doctor directory |
| `/doctors/[id]` | Admin doctor details and linked patients |
| `/patients` | Admin patient directory |
| `/doctor` | Doctor profile and assigned patients |
| `/patient` | Patient self-service profile |

## Technical decisions

### Centralized API client and cookie-based sessions

All pages use one API helper instead of implementing fetch behavior independently. This keeps credential handling, JSON headers, cache behavior, query serialization, and response errors consistent. The backend owns the session in an HttpOnly cookie; the frontend checks `/auth/me` to resolve the current user and role. This avoids storing session tokens in browser-accessible local storage.

### Server-backed filtering and page-local state

Search, filters, and pagination are sent to the API, which returns only the requested page and its pagination metadata. This keeps browser memory and network payloads bounded as records grow. Forms and filters use page-local React state because they are short-lived UI state, while the API remains the source of truth for persisted records; a global client-side copy of the database is unnecessary.

## Visual evidence

### Desktop

| Home | Sign in |
| --- | --- |
| ![Home page on desktop](./public/screenshots/home-desktop.png) | ![Sign-in page on desktop](./public/screenshots/login-desktop.png) |

| Dashboard | Doctors |
| --- | --- |
| ![Dashboard on desktop](./public/screenshots/dashboard-desktop.png) | ![Doctor directory on desktop](./public/screenshots/doctors-desktop.png) |

| Patients |
| --- |
| ![Patient directory on desktop](./public/screenshots/patients-desktop.png) |

### Mobile

| Sign in | Dashboard |
| --- | --- |
| ![Sign-in page on mobile](./public/screenshots/login-mobile.png) | ![Dashboard on mobile](./public/screenshots/dashboard-mobile.png) |
