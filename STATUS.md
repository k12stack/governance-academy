# Status

**Phase 0 (verify and plan): approved.**

**Phase 1 (skeleton): deployed on Vercel from `main`.** The custom address tasb-demo.k12stack.org is added in Vercel; its DNS record at GoDaddy waits on the owner's sign-in code.

**Phase 2 (trustee record): built on branch `phase-2-record`; not yet on `main`.**

Done in phase 2:
- Requirement engine: versioned rules (cybersecurity changes on Sept 1, 2026), statuses not yet applicable, in progress, due soon, complete, exceeded and deficient; anniversary windows; late credit cures a deficiency.
- Trustee record (`/record`), learning record with print and CSV or xAPI-style JSON export (`/record/history`, `/record/export`), pathways with the reason for each suggestion (`/pathways`), rules table with sources (`/rules`).
- Board grid (`/board`), outside-credit entry for the recordkeeper (`/board/credit`, kept in a browser cookie because there is no database), pre-election announcement with minutes wording and the website-posting reminder (`/board/announcement`).
- The official-record notice (rule R9) wherever status appears. Persona scoping enforced on the server for every page and the export.
- Unit tests 51/51, type check and lint clean, production build passes. End-to-end tests added for every new route and for the credit flow; they run in CI.

Not yet run: Lighthouse.

## Go-live reminder

**Go-live requires an active database.** The demo runs on in-memory synthetic data. Before anything goes live with real users or real records: create a Supabase project (or the TASB-approved Postgres host), apply `supabase/migrations/0001_init.sql`, set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, and run `npm run seed`. The in-memory mode resets on every deploy and cannot store new records.
