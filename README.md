# Doctor Tracker — Frontend

Doctor Tracker is a responsive Next.js application for authenticated care teams to manage doctor profiles, patient records, and practice activity. It provides role-aware workspaces, searchable and filterable directories, server-backed pagination, and dashboard analytics through a REST API.

## Features

- Secure sign-in and role-aware routes for administrators, doctors, and patients.
- Admin dashboard with doctor and patient totals, patients-per-doctor breakdowns, and date-based activity charts.
- Doctor directory with create/edit/delete, search, specialization and hospital filters, date filters, and pagination.
- Doctor profiles with linked-patient lists, patient search/date filters, pagination, and add/remove actions.
- Patient directory with create/edit/delete, detail view, search, condition/doctor/date filters, and pagination.
- Doctor and patient workspaces, responsive navigation, loading/error/empty states, and mobile-friendly layouts.

## Setup

### Requirements

- Node.js 20 or later
- pnpm
- Access to the Doctor Tracker REST API

### Run locally

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create the local environment file:

   ```bash
   cp .env.example .env
   ```

3. Start the frontend:

   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

During local development, Next.js proxies API requests through `/backend-api` to avoid browser CORS restrictions. `NEXT_PUBLIC_API_URL` is used outside development; set it to the REST API base URL, including `/api`, in the deployment environment.

### Checks

```bash
pnpm lint
pnpm build
```

## System architecture

The browser renders the Next.js App Router pages and uses a shared typed API client for REST requests. The client includes cookie credentials, serializes filters and pagination, and surfaces API errors consistently. In development, a Next.js rewrite proxies `/backend-api/*` to the standalone API server. In deployments, the frontend calls the configured `NEXT_PUBLIC_API_URL`. The API remains responsible for authentication, authorization, validation, and persistence; list pages request filtered, paginated results rather than loading complete collections into the browser.

## Technical decisions

### Centralized API client and cookie-based sessions

Pages share one API helper instead of implementing fetch behavior independently. This keeps JSON headers, cookie credentials, no-store behavior, query strings, and HTTP error handling consistent. Authentication stays with the REST API, while the frontend uses `/auth/me` to resolve the current role and protect workspace navigation.

### Page-local UI state and server-backed pagination

Forms, filters, selected pages, and dialogs use React state local to their pages. The API remains the source of truth for records and returns filtered pages, so the browser does not need a global client-side copy of the doctor and patient databases. Filter submissions are explicit, avoiding a request on every keystroke.

## Visual evidence

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Home | [Home desktop](public/screenshots/home-desktop.png) | — |
| Sign in | [Login desktop](public/screenshots/login-desktop.png) | [Login mobile](public/screenshots/login-mobile.png) |
| Dashboard | [Dashboard desktop](public/screenshots/dashboard-desktop.png) | [Dashboard mobile](public/screenshots/dashboard-mobile.png) |
| Doctors | [Doctors desktop](public/screenshots/doctors-desktop.png) | — |
| Patients | [Patients desktop](public/screenshots/patients-desktop.png) | — |
# Doctor-Tracker-Frontend
