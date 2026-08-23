# Betaware

Betaware is a curated product-discovery and launch platform with a bold brutalist identity. It gives early-stage products a structured place to launch, helps visitors discover useful software by topic and momentum, and provides editorial teams with a role-protected review workflow.

## Highlights

- Discover products through full-text search, trending rankings, topic pages, and date-based launch archives.
- Browse a structured taxonomy of 22 category groups and more than 300 focused topics.
- Publish media-rich product profiles with logos, screenshots, makers, tags, pricing, platform, and launch metadata.
- Submit products through a founder workflow with editorial notes, change requests, scheduling, approval, rejection, and publishing.
- Manage permissions through member, reviewer, admin, and owner roles.
- Authenticate with persistent server-side sessions, email verification, password recovery, email changes, and account deletion.
- Moderate community reports while preserving a clear review and decision history.
- Run locally with PostgreSQL and use Resend for production transactional email.

## Screenshots

The screenshots below use illustrative catalog content to demonstrate the interface. Runtime catalog and account data are not stored in this repository.

### Home

![Betaware discovery homepage](docs/screenshots/home.png)

### Discovery

| Browse | Search |
| --- | --- |
| ![Browse the Betaware taxonomy](docs/screenshots/browse.png) | ![Search the Betaware catalog](docs/screenshots/search.png) |

| Trending | Category |
| --- | --- |
| ![Trending product rankings](docs/screenshots/trending.png) | ![Products within a focused category](docs/screenshots/category-ai-assistant.png) |

### Launches

| Product profile | Launch archive |
| --- | --- |
| ![Media-rich Betaware product profile](docs/screenshots/product.png) | ![Date-based Betaware launch archive](docs/screenshots/launch-archive.png) |

### Accounts And Policies

| Founder access | Privacy policy |
| --- | --- |
| ![Betaware login and registration page](docs/screenshots/login.png) | ![Betaware privacy policy](docs/screenshots/privacy.png) |

![Betaware terms of service](docs/screenshots/terms.png)

## Technology

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, and modular CSS |
| Backend | Node.js HTTP API with controllers, services, and repositories |
| Database | PostgreSQL, Prisma ORM, and versioned migrations |
| Authentication | Secure HTTP-only cookies and database-backed sessions |
| Email | Resend transactional email with local verification previews |
| Authorization | Role-based access control for members, reviewers, admins, and owners |

## Architecture

```text
betaware/
|-- prisma/                 # Schema, migrations, and database seed
|-- public/                 # Static public assets
|-- server/
|   |-- bootstrap/          # Dependency and repository construction
|   |-- controllers/        # HTTP request handlers
|   |-- repositories/       # PostgreSQL and storage access
|   |-- services/           # Authentication, catalog, and editorial rules
|   `-- index.js            # API entry point and route registration
|-- src/
|   |-- app/                # Application shell and client routing
|   |-- components/         # Shared interface components
|   |-- features/           # Feature APIs, hooks, and state
|   |-- pages/              # Public, account, and administration screens
|   `-- styles/             # Global and page-level styles
`-- docs/screenshots/       # GitHub documentation images
```

Business rules live in services, persistence is isolated behind repositories, and the React application consumes the backend through feature-level API modules.

## Local Development

### Requirements

- Node.js 20 or newer
- npm
- PostgreSQL 16 or newer

### Installation

```bash
git clone https://github.com/sniiitik/Betaware.git
cd Betaware
npm install
cp .env.example .env
createdb betaware
npm run db:generate
npm run db:migrate
npm run db:seed
```

Update `.env` with your PostgreSQL credentials before running the database commands. Never commit `.env`.

### Start The Application

Run the API and frontend in separate terminals:

```bash
npm run dev:server
```

```bash
npm run dev:client
```

Open [http://localhost:5173](http://localhost:5173). The API listens on `http://127.0.0.1:4000`.

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_PROVIDER` | Selects PostgreSQL-backed storage with `postgres`. |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma and the API. |
| `AUTH_COOKIE_NAME` | Name of the persistent authentication cookie. |
| `AUTH_SESSION_TTL_DAYS` | Number of days before a session expires. |
| `AUTH_ADMIN_EMAILS` | Comma-separated emails that receive admin access. |
| `AUTH_OWNER_EMAILS` | Comma-separated emails that receive owner access. |
| `APP_BASE_URL` | Public frontend origin used to build account links. |
| `RESEND_API_KEY` | Resend API key for transactional email delivery. |
| `EMAIL_FROM` | Verified sender address used for account emails. |

When `RESEND_API_KEY` is empty, verification links are exposed as local development previews instead of being sent by email.

## Roles

| Role | Access |
| --- | --- |
| Member | Browse, maintain an account, submit products, and track submissions. |
| Reviewer | Begin reviews, add editorial context, and request changes. |
| Admin | Make final publishing decisions, resolve reports, and manage eligible roles. |
| Owner | Manage the complete role hierarchy, including admins and ownership. |

Administrative navigation and API endpoints are protected by server-side authorization, not only hidden in the interface.

## Commands

```bash
npm run dev:client    # Start the Vite development server
npm run dev:server    # Start the API with file watching
npm run build         # Create a production frontend build
npm run preview       # Preview the production frontend build
npm run server        # Start the API without file watching
npm run db:generate   # Generate the Prisma client
npm run db:migrate    # Apply committed database migrations
npm run db:seed       # Rebuild public taxonomy and seed catalog data
```

## Data Safety

Environment files, credentials, sessions, user-uploaded media, runtime JSON stores, dependencies, and generated builds are excluded from Git. Public screenshots contain illustrative product information and no private account data.

## License

See [LICENSE](LICENSE) for licensing information.
