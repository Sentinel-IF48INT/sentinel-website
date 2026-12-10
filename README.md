<div align="center">

# 🛡️ SENTINEL

**Geopolitical travel safety and threat advisory platform for Indonesian citizens (WNI).**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
![Status](https://img.shields.io/badge/status-MVP-0D9488)
![Tests](https://img.shields.io/badge/Vitest-24%2F24%20passing-success)

</div>

<!-- Add a screenshot or GIF here, e.g. ![SENTINEL demo](docs/demo.png) -->

## About

SENTINEL helps Indonesian travelers check how safe a destination is before and during a trip. Search a country and get:

- **Risk level** (L1 to L4) with a short safety summary
- **Active safety alerts** for that destination
- **Nearest Indonesian embassy (KBRI)** contacts, with a one-tap SOS shortcut for L4 countries

The MVP covers **15 curated benchmark countries** and one origin citizenship (Indonesian passport).

## Features

| Feature | Description | Status |
|---|---|:---:|
| Onboarding & Risk Guide | Full-screen gate-first onboarding with layered radar-pulse logo, pulsating radar loader, destination quick search, and L1–L4 risk guide | ✅ |
| Bilingual UI (EN / ID) | Live English / Bahasa Indonesia toggle across onboarding, auth, map, KBRI contacts, and WNI checklists for all countries | ✅ |
| Destination search | English / Bahasa Indonesia names, ISO codes and aliases (e.g. `Japan`, `Jepang`) | ✅ |
| Safety profile | Risk banner, advisory text, active alerts, KBRI contact card, SOS link for L4 | ✅ |
| Interactive risk map | MapLibre GL map with color-coded markers and tooltips | ✅ |
| Authentication + RBAC | Scrypt-hashed passwords, HttpOnly HMAC session cookies, `TRAVELER` and `ADMINISTRATOR` roles | ✅ |
| Forgot & Reset Password | Enumeration-safe reset request, SHA-256 single-use token, `[DEMO]` link preview, `/reset-password` UI | ✅ |
| Watchlist | Floating slide-over sidebar to save, remove, and add reminder notes on destinations (Traveler only) | ✅ |
| Admin mode | Simulate risk-level changes and manage advisory sources (Administrator only) | ✅ |

<details>
<summary><b>Benchmark countries</b></summary>

| Risk | Level | Countries |
|---|:---:|---|
| 🟢 Low | L1 | Japan, Switzerland, Singapore, Australia, New Zealand |
| 🟠 Elevated | L2-L3 | France, Thailand, Brazil (L2); Turkey, Egypt (L3) |
| 🔴 Critical | L4 | Mali, Haiti, Syria, Yemen, Somalia |

</details>

> [!CAUTION]
> All embassy hotlines, addresses and emails in the dataset are placeholders tagged `[DEMO]`. Do not rely on them in a real emergency.

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui
- **Map:** MapLibre GL
- **Backend:** Next.js Route Handlers, `pg` driver
- **Database:** PostgreSQL (3NF schema)
- **Tooling:** ESLint 9, Turbopack

## Getting Started

### Prerequisites

- Node.js 20 or newer
- PostgreSQL 14 or newer (optional, see below)

### Quick start (no database)

```bash
git clone <repo-url> sentinel-web
cd sentinel-web
npm install
npm run dev
```

Open <http://localhost:3000> and click **Sign In**. Without `DATABASE_URL`, the app uses a built-in in-memory copy of the seed data (`"dataSource": "demo-seed"`).

### With PostgreSQL

```bash
createdb -U postgres sentinel
psql -U postgres -d sentinel -f db/schema.sql
psql -U postgres -d sentinel -f db/seed.sql

cp .env.example .env.local   # then set DATABASE_URL
npm run dev
```

```env
DATABASE_URL=postgresql://postgres:<password>@localhost:5432/sentinel
```

> [!IMPORTANT]
> If `DATABASE_URL` is set but the database is unreachable, the API returns `503`. It never silently falls back to demo data.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Traveler | `raka.pratama@email.com` | `Sentinel@2026` |
| Administrator | `dimas.handoko@email.com` | `Sentinel@2026` |

These accounts are for local development only. The Log In modal also has a collapsible **demo accounts** section for quick fill.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit & route integration tests |

## Architecture

```mermaid
flowchart LR
    UI["UI<br/>app/page.tsx<br/>login-modal.tsx"] -->|fetch JSON| API["POST /api/auth/login"]
    API --> SVC["AuthService"]
    SVC --> MODEL["Domain models<br/>lib/models.ts"]
    SVC -->|DATABASE_URL set| DB[("PostgreSQL")]
    SVC -.->|not set| SEED["In-memory demo seed"]
```

The project uses three layers: a presentation layer (React UI), an application layer (route handler, `AuthService`, domain models) and a persistence layer (`pg` pool or demo seed). The domain model in `lib/models.ts` follows the UML class design: an abstract `User` with `Traveler` and `Administrator` subclasses, plus `Destination`, `SafetyAlert`, `EmergencyContact` and `Watchlist`.

<details>
<summary><b>Project structure</b></summary>

```text
sentinel-web/
├── app/
│   ├── api/
│   │   ├── admin/destinations/route.ts # GET/PATCH risk overrides (ADMIN)
│   │   ├── auth/forgot-password/route.ts # POST /api/auth/forgot-password
│   │   ├── auth/login/route.ts         # POST /api/auth/login (sets HttpOnly cookie)
│   │   ├── auth/logout/route.ts        # POST /api/auth/logout
│   │   ├── auth/me/route.ts            # GET /api/auth/me
│   │   ├── auth/register/route.ts      # POST /api/auth/register
│   │   ├── auth/reset-password/route.ts # POST /api/auth/reset-password
│   │   ├── destinations/route.ts       # GET /api/destinations?q=
│   │   └── watchlist/route.ts          # GET/POST/DELETE /api/watchlist (TRAVELER)
│   ├── reset-password/page.tsx         # Password reset page (?token=...)
│   ├── globals.css
│   ├── layout.tsx                      # Root layout with LanguageProvider (EN/ID)
│   └── page.tsx                        # Gate-first onboarding & lazy-loaded platform entry
├── components/
│   ├── auth/login-modal.tsx            # Log In, Register & Forgot Password dialog
│   ├── destination/document-checklist.tsx # WNI pre-departure entry checklist & PDF print
│   ├── i18n/language-provider.tsx      # EN / ID context & LanguageToggle pill
│   ├── onboarding/welcome-modal.tsx    # Full-screen editorial onboarding & quick search
│   ├── platform/sentinel-platform.tsx  # Main map, advisories, KBRI & floating watchlist
│   └── ui/
│       ├── mapcn-marker-content.tsx    # MapLibre GL wrapper
│       └── sentinel-radar-logo.tsx     # Layered radar-pulse logo & pulsating loader
├── db/
│   ├── schema.sql                      # PostgreSQL schema (3NF)
│   └── seed.sql                        # Demo users and 15 benchmark destinations
├── docs/archive/django-skeleton/       # Archived legacy Django files
├── lib/
│   ├── auth-service.ts                 # Login & registration logic
│   ├── db.ts                           # Shared pg pool
│   ├── demo-store.ts                   # Shared in-memory store for demo-seed mode
│   ├── destination-catalog.ts          # 15-country catalog & WNI document rules
│   ├── destination-service.ts          # Search validation & profile controller
│   ├── form-validators.ts              # RegExp registration validators
│   ├── i18n.ts                         # Typed EN / ID UI translation dictionaries
│   ├── i18n-destinations.ts            # Indonesian destination, KBRI & checklist translations
│   ├── models.ts                       # OOP domain model
│   ├── session.ts                      # HMAC-SHA256 signed HttpOnly cookie helpers
│   ├── utils.ts
│   └── welcome-destinations.ts         # Lightweight curated options for onboarding search
├── tests/
│   ├── unit/                           # Domain model & validator tests
│   └── integration/                    # API route & RBAC integration tests
├── public/
├── .env.example
└── package.json
```

</details>

## API

### `POST /api/auth/login`

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"raka.pratama@email.com","password":"Sentinel@2026"}'
```

| Status | Meaning |
|---|---|
| `200` | Valid credentials. Returns `{ success, user, dataSource }` |
| `400` | Empty fields, invalid email, or malformed JSON |
| `401` | Wrong email or password (same message for both) |
| `503` | Database configured but unreachable |

### `POST /api/auth/forgot-password` & `POST /api/auth/reset-password`

- `POST /api/auth/forgot-password` accepts `{ "email": string }`, stores a SHA-256 hash of a random 32-byte token in `PasswordResetToken` (30-minute expiry), and always returns an enumeration-safe `200` response. When no SMTP server is configured in local/demo mode, it includes `demoResetUrl` (`/reset-password?token=...`) so the full flow can be tested without an external mail server.
- `POST /api/auth/reset-password` accepts `{ "token": string, "password": string, "confirmPassword"?: string }`, verifies the token hash, expiry, and unused status, updates `password_hash` via `User.hashPassword()`, and marks the token used.

## Security

- **SQL injection:** parameterized queries only
- **Password storage:** salted scrypt hashes, never plaintext
- **Password reset tokens:** 32-byte random tokens stored only as SHA-256 hashes with 30-minute expiry and single-use enforcement (`used_at`)
- **Timing attacks:** constant-time comparison with `crypto.timingSafeEqual`
- **Account enumeration:** identical `401` response for unknown email and wrong password on login, and identical `200` message on forgot-password requests
- **Data exposure:** `passwordHash` is stripped from all API responses
- **Input validation:** the server re-validates every field, even after client validation

## Testing

- **Automated tests (Vitest):** unit tests for domain entities (`lib/models.ts`) & RegExp validators (`lib/form-validators.ts`), plus API integration tests for `/api/destinations`, `/api/auth/*`, `/api/watchlist`, and `/api/admin/destinations`.

```bash
npm test           # Vitest unit & integration tests
npx tsc --noEmit   # type-check
npm run lint       # lint
npm run build      # production build
```

## Roadmap

- [x] HCI prototype with 15-country whitelist and MapLibre risk map
- [x] PostgreSQL 3NF schema and seed data
- [x] OOP domain model and end-to-end login
- [x] HttpOnly session cookie and RBAC route guards
- [x] Forgot password & single-use token reset flow
- [x] Automated unit & integration tests with Vitest (7 suites, 24 tests)
- [x] Full-screen radar onboarding, EN/ID localization, and floating Watchlist sidebar
- [ ] Login rate limiting and admin audit log
- [ ] End-to-end browser tests with Playwright

Out of scope for the MVP: push notifications, itinerary planning, multiple origin countries and third-party OAuth.

## Team

**Bluish Pinkies Coco Puff**, built for *Software Implementation and Testing (IMPAL)* and *Human-Computer Interaction (HCI)* (`IF-48-INT`), Telkom University.

## License

This is an academic project. No open-source license has been declared, so all rights are reserved by the authors. Contact the team before reusing the code.