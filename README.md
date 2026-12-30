# Click26-ATS

Applicant tracking system for recruitment. Arabic (RTL) and French (LTR).

## Structure

```
apps/careers   Public careers site (applicants)      → :3000
apps/admin     Recruiter dashboard (Supabase Auth)   → :3001
packages/ui    Shared UI components
packages/db    Supabase clients (public / server)
packages/shared Locales, statuses, validation
```

Backend: Supabase project `recruitment-service` (eu-west-3). Deployment: Render (`render.yaml`).

## Getting started

```bash
nvm use            # Node 22
npm install
cp .env.example apps/careers/.env.local
cp .env.example apps/admin/.env.local
npm run dev:careers
npm run dev:admin
```

Set `SUPABASE_SECRET_KEY` only in local `.env.local` files and in Render env vars. Never commit it.

## Scripts

- `npm run build` — build all workspaces
- `npm run typecheck` — TypeScript check across workspaces
