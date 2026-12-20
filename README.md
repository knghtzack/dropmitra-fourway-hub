# DropMitra Fourway Hub

DropMitra is a food and grocery delivery app for small towns. One React codebase provides separate Customer, Partner, Rider, and Admin screens.

## Stack

- React 19 and TanStack Start
- Vite and Tailwind CSS
- Supabase for owner-managed accounts and application data
- Vitest for tests

The project is self-hosted with no proprietary platform dependency. The production build uses Nitro's standalone Node server.

## Getting started

Install [Bun](https://bun.sh/), then run:

```sh
git clone <this-repository-url>
cd <repository-name>
bun install
bun run dev
```

Open the local URL printed by Vite.

## Environment

The app reads its owner-managed Supabase project from `.env`:

```sh
VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="your-publishable-key"
```

The same values can be supplied as `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for server-side rendering. Only the publishable key belongs in browser configuration. Never put a service-role key in a `VITE_` variable.

The owner-database setup and verification SQL is in `supabase/setup/`.

## Scripts

```sh
bun run dev        # Start the development server
bun run build      # Build the client and standalone Node server
bun run start      # Serve the production build from .output/
bun run preview    # Preview the client build with Vite
bun run test       # Run tests once
bun run lint       # Run ESLint
```

## Routes

- `/customer` — customer ordering and account screens
- `/partner` — partner order and shop screens
- `/rider` — rider delivery screens
- `/admin` — admin sign-in and management screens
- `/` redirects to `/customer`

Pricing, order workflow, delivery, and persistence logic live under `src/lib/`.
