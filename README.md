# Event Platform

A simple event management and registration platform built for the Addon Shareware assignment.

Organizations can create events, design a public landing page, build a custom registration form, manage ticket categories, publish the event, and track participants. Visitors can register through a public link and look up their confirmation code later.

## Tech stack

- **Frontend:** React 19, Vite, React Router, Tailwind CSS, Axios, Lucide icons
- **Backend:** Node.js, Express, MongoDB with Mongoose
- **Auth:** JWT stored in an httpOnly cookie, passwords hashed with bcrypt
- **Images:** Cloudinary (2 MB upload limit)
- **Email:** Nodemailer (optional; logs to the terminal when SMTP is not configured)

## Features

- Organization sign-up and login with logo, phone and description
- Organization-scoped data: every event query is filtered by the `orgId` from the JWT
- Event CRUD with status lifecycle: draft, published, unpublished, cancelled
- Landing page builder with reorderable, editable and hideable sections
- Registration form builder with text, textarea, email, phone, number and select fields
- Ticket categories with capacity and sold-seat tracking
- Publish checklist, public event link and locked editing after publish
- Public event page, registration flow, seat checks and confirmation page
- Participant search, ticket/date filters, pagination, stats, detail view and CSV export
- Server-side Cloudinary uploads for logos, banners and section images

## Project structure                                                                                  

```
Event_task/
  client/                 React client
    src/
      components/         Shared UI, form fields, section renderer, image uploader
      layouts/            Event tabs layout
      lib/                API client, formatting and style helpers
      pages/              Auth, dashboard, events, public event, confirmation
      main.jsx            App bootstrap and auth provider
      App.jsx             Routes
  server/                 Express API
    config/               Database and Cloudinary setup
    controllers/          Organization, event, ticket, participant, public, upload
    middlewares/          JWT auth middleware
    models/               Organization, Event, Ticket, Registration
    routes/               API route groups
    services/             Image storage and email helpers
    index.js              Server entry point
```

## Getting started

### Prerequisites

- Node.js 18 or newer
- A MongoDB connection string (MongoDB Atlas works)
- A Cloudinary account (free tier is enough)
- Optional: SMTP credentials for confirmation emails

### 1. Backend

```bash
cd server
npm install
copy .env.example .env
```

Fill in `server/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port, default `5000` |
| `MONGO_URI` | MongoDB connection string including the database name |
| `JWT_SECRET` | Long random string used to sign auth cookies |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Optional email settings |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials |

Start the API:

```bash
npm run dev
```

The server runs at `http://localhost:5000`.

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

The client runs at `http://localhost:5173`. In development it proxies `/api` to the server. This proxy only exists in the Vite dev server and is not part of a production build.

### Production build

```bash
cd client
npm run build
```

## Deploying on Vercel

The app is deployed as two Vercel projects:

1. **API project** — Root directory `server`. Add `MONGO_URI`, `JWT_SECRET`, the Cloudinary variables, and the optional SMTP variables in the Vercel project settings.
2. **Client project** — Root directory `client`. Vercel detects Vite and builds with `npm run build` into `dist`.

`client/vercel.json` handles two things that the Vite dev proxy does not do in production:

- It proxies `/api/*` to the deployed API, so the browser sees one origin and the httpOnly auth cookie stays first-party.
- It rewrites other paths to `/index.html`, so React Router deep links such as `/dashboard`, `/event/:slug` and `/confirmation/:code` work on refresh or when opened directly.

If the API deployment URL changes, update it in `client/vercel.json` and in `client/vite.config.js`. Commit `client/vercel.json` and redeploy the client after changing it. The file must live in the Vercel project's Root Directory, so keep the client project's root set to `client`. If the client project is configured from the repository root instead, move `vercel.json` to the repository root and point its `outputDirectory` at `client/dist`.

## Main routes

### Public pages

| Route | Description |
| --- | --- |
| `/login` | Organization login |
| `/register` | Organization sign-up |
| `/event/:slug` | Public event landing page and registration form |
| `/confirmation/:code` | Registration confirmation lookup |

### Organization dashboard

| Route | Description |
| --- | --- |
| `/dashboard` | Stats and recent registrations |
| `/events` | Search and filter events |
| `/events/:eventId` | Event overview |
| `/events/:eventId/landing` | Landing page builder |
| `/events/:eventId/form` | Registration form builder |
| `/events/:eventId/tickets` | Ticket categories |
| `/events/:eventId/participants` | Participant list and CSV export |
| `/events/:eventId/publish` | Publish checklist and event lifecycle |
| `/profile` | Organization profile |

## API overview

### Organizations

- `POST /api/organizations/register`
- `POST /api/organizations/login`
- `POST /api/organizations/logout`
- `GET /api/organizations/me`
- `PUT /api/organizations/profile`

### Events (JWT required)

- `GET /api/events/dashboard`
- `GET /api/events`, `POST /api/events`
- `GET /api/events/:id`, `PUT /api/events/:id`, `DELETE /api/events/:id`
- `PUT /api/events/:id/sections`
- `PUT /api/events/:id/fields`
- `PUT /api/events/:id/publish`, `PUT /api/events/:id/unpublish`, `PUT /api/events/:id/cancel`

### Tickets and participants (JWT required)

- `GET /api/events/:id/tickets`, `POST /api/events/:id/tickets`
- `PUT /api/events/:id/tickets/:ticketId`, `DELETE /api/events/:id/tickets/:ticketId`
- `GET /api/events/:id/participants`
- `GET /api/events/:id/participants/export`

### Public

- `GET /api/public/events/:slug`
- `POST /api/public/events/:slug/register`
- `GET /api/public/registrations/:code`

### Images (JWT required)

- `POST /api/uploads/image`

## Notes

- Images are uploaded to Cloudinary on the server, and only the secure URL is stored in MongoDB. If the Cloudinary keys are missing, image uploads return `503`.
- The client validates file type and a 2 MB size limit before uploading.
- If SMTP settings are empty, confirmation emails are printed in the server terminal instead of being sent.
- Duplicate registration emails are prevented per event.
- Seat reservations use atomic updates so concurrent registrations cannot oversell a ticket category or the event.
