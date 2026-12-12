# StockPulse

Browser-based POS and inventory system for campus kiosks, hostel shops and mini-marts.
React + TypeScript + Vite + Tailwind v4, backed by Supabase (PostgreSQL).

## Get running

1. Install [Node.js](https://nodejs.org) (LTS) and [Git](https://git-scm.com).
2. Clone the repo and open the `stockpulse` folder.
3. `npm install`
4. Copy `.env.example` to `.env` and paste the Supabase URL and anon key from the team lead (never commit `.env`).
5. `npm run dev`

Before opening a pull request run `npm run build` (it type-checks first).

## Where things live

- `src/features/<feature>/` is where each role works: api, components, hooks, store.
- `src/components/ui` and `src/components/layout` are shared UI. Use them, don't copy them.
- `src/assets/index.css` holds the colour and animation tokens. Use token classes, never hex values.
- `supabase/migrations/` holds SQL, one numbered file per owner (see `docs/ROLES.md`).
- `src/App.tsx` and `src/main.tsx` are team lead only. Ask for changes there.

Roles and ownership: `docs/ROLES.md`. Data shapes and RPCs: `docs/API_CONTRACT.md`.
