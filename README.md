# Betaware

Betaware is a curated startup-discovery and launch platform with a brutalist visual identity. Founders can submit products, follow editorial review, and publish image-rich launch pages. Members can browse the catalog by topic, date, trend, and search.

## Stack

- React 18 and Vite
- Node.js HTTP API
- Prisma ORM and PostgreSQL
- Resend for transactional email
- Role-based access for members, reviewers, admins, and owners

## Local setup

Requirements: Node.js, npm, and PostgreSQL 16 or newer.

```bash
npm install
cp .env.example .env
createdb betaware
npm run db:generate
npm run db:migrate
npm run db:seed
```

Update `.env` with your local database credentials. For real verification and recovery emails, add a Resend API key and verified sender address. Never commit `.env`.

Run the API and frontend in separate terminals:

```bash
npm run dev:server
```

```bash
npm run dev:client
```

Open [http://localhost:5173](http://localhost:5173).

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_PROVIDER` | Use `postgres` for PostgreSQL storage. |
| `DATABASE_URL` | PostgreSQL connection string. |
| `AUTH_COOKIE_NAME` | Name of the authentication cookie. |
| `AUTH_SESSION_TTL_DAYS` | Session lifetime in days. |
| `AUTH_ADMIN_EMAILS` | Comma-separated emails promoted to admin. |
| `AUTH_OWNER_EMAILS` | Comma-separated emails promoted to owner. |
| `APP_BASE_URL` | Public frontend URL used in email links. |
| `RESEND_API_KEY` | Resend API key; leave blank for local preview links. |
| `EMAIL_FROM` | Verified sender used for transactional email. |

## Useful commands

```bash
npm run build
npm run db:generate
npm run db:migrate
npm run db:seed
npm run server
```

## Data safety

Local credentials, sessions, uploaded images, runtime JSON stores, dependencies, and generated builds are excluded from Git. The repository contains only the public category taxonomy and an environment-variable template.
