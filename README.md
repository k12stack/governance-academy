# Governance Academy (demo)

Candidate demonstration by Thomas Lawing, built on K12stack. Not a TASB product or service. All people, districts, courses and records are fictional.

Proposed: if the author joins TASB, this would be built and owned by TASB.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

No database is needed: without Supabase settings the app serves the synthetic dataset from memory. To use Supabase, apply `supabase/migrations/0001_init.sql`, set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, then run `npm run seed`.

## Checks

```bash
npm run check        # typecheck, lint, unit tests
npm run build
npm run test:e2e     # banner, noindex, axe (light and dark), 380px, persona switch
```

Locally with an installed Chrome instead of Playwright's browser: `PW_CHANNEL=chrome npm run test:e2e`.

## Layout

| Path | What |
| --- | --- |
| `docs/` | Operating model, PRD, architecture |
| `src/lib/seed/rules.ts` | Training requirements as dated, sourced data |
| `src/lib/seed/generate.ts` | Deterministic synthetic dataset |
| `src/lib/data/` | The only module that reads data (server-only) |
| `src/lib/personas.ts` | The seven demo personas |
| `supabase/migrations/` | Schema; RLS on every table, no anon policies |
| `tests/` | Unit (Vitest) and end-to-end (Playwright with axe) |

Project logs: `STATUS.md`, `DECISIONS.md`, `ASSUMPTIONS.md`, `SOURCES.md`, `QUESTIONS-FOR-TASB.md`.
