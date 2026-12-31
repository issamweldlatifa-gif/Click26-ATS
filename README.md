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

## Supabase: première mise en service

Les migrations sont déjà appliquées sur le projet `recruitment-service`. Pour créer le premier compte administrateur :

1. Ouvrir le dashboard Supabase → **Authentication → Users → Add user** et créer le compte (e-mail + mot de passe, *Auto Confirm*).
2. Le premier utilisateur reçoit automatiquement le rôle `admin` (trigger `handle_new_user`).
3. Les autres membres de l'équipe sont ajoutés de la même façon, puis leur rôle (`recruiter` ou `viewer`) est ajusté dans la table `profiles`.

L'inscription publique est **désactivée** (`disable_signup = true`) : sans cela, n'importe qui pourrait créer un compte `viewer` et lire les candidatures et les CV.

Le site public utilise uniquement la clé publishable. Les règles RLS limitent les écritures au staff (`can_edit()`).
