# StockPilot — Shop Management System

Retail operating platform: POS, inventory, purchasing, expenses, reporting, RBAC.
UI generated from the **Stitch "Retail Operating Platform"** project (Neomorphic / Tactile design).

## Stack

- **Next.js 16** (App Router, Turbopack) · **React 19** · **TypeScript**
- **Tailwind CSS v4** — neumorphic design system in `src/app/globals.css`
- **PostgreSQL** + **Drizzle ORM** (`src/db`)
- Auth: signed JWT session cookie (`jose`) + `bcryptjs`, enforced in `src/proxy.ts`

## Roles (only two)

| Role | Access |
|------|--------|
| **owner** | Everything + User Management, Audit Logs, Settings |
| **shopkeeper** | Dashboard, POS, Products, Inventory, Purchases, Sales, Expenses |

RBAC is centralized in `src/lib/rbac.ts` (drives both the sidebar and route guards).

## Setup

### 1. Postgres
You need a running PostgreSQL instance. Either install Postgres locally, or use Docker:

```bash
docker run --name retailos-pg -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=shop_management -p 5432:5432 -d postgres:16
```

### 2. Environment
Copy `.env.example` → `.env.local` and adjust `DATABASE_URL` / `AUTH_SECRET`:

```
DATABASE_URL=postgres://postgres:postgres@localhost:5432/shop_management
AUTH_SECRET=<openssl rand -base64 32>
```

### 3. Schema + seed

```bash
npm run db:push     # apply schema to the database
npm run db:seed     # create demo users + sample catalog
```

### 4. Run

```bash
npm run dev         # http://localhost:3000
```

## Demo logins (from seed)

- **Owner** — `owner@retailos.app` / `owner123`
- **Shopkeeper** — `keeper@retailos.app` / `keeper123`

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run db:generate` | Generate SQL migration from schema |
| `npm run db:push` | Push schema directly to DB |
| `npm run db:migrate` | Run generated migrations |
| `npm run db:seed` | Seed demo data |

## Structure

```
src/
  app/
    login/                 # public auth page + login action
    (app)/                 # authenticated shell (sidebar + topbar)
      dashboard/ pos/ products/ inventory/ purchases/
      sales/ expenses/ users/ audit/ settings/
  components/              # Sidebar, Topbar, Icon, neumorphic ui.tsx
  db/                      # schema.ts, index.ts (client), seed.ts
  lib/                     # auth, session, rbac, format, actions
  proxy.ts                 # route protection + RBAC (Next 16 proxy convention)
stitch-screens/            # design-system.md reference from Stitch
```

## Modules → Stitch screens

Dashboard · POS · Products · Inventory · Purchases · Sales & Reports · Expenses ·
User Management (owner) · Audit Logs (owner) · Settings (owner).

## Notes / next steps

- POS checkout is fully transactional: validates stock, prices server-side, decrements
  inventory, writes an `inventory_transactions` row + audit log per sale.
- List pages (Products, Purchases, Expenses, Users) read live data; create/edit forms
  are stubbed with "New …" buttons ready to wire to server actions.
- Tax rate is read from `settings` and applied at checkout.
