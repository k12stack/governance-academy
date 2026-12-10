# Status

**Phase 0 (verify and plan): approved.**

**Phase 1 (skeleton): deployed on Vercel from `main` at https://tasb-demo.k12stack.org.**

**Phases 2 to 6: built on branch `phase-2-record` and merged to `main` through pull request 1.**

- **Phase 2, the trustee record:** requirement engine with versioned rules (cybersecurity changes on Sept 1, 2026); statuses not yet applicable, in progress, due soon, complete, exceeded and deficient; the record, learning history with print and CSV or xAPI-style export, pathways, the rules table, the board grid, outside-credit entry, and the pre-election announcement.
- **Phase 3, the learning platform:** catalog, lesson player with captions and transcripts, knowledge checks, completion that posts to the record, evaluations, certificates with a public verify page, and the Board Officer Institute cohort with facilitator check-in codes.
- **Phase 4, BDS owns it:** course authoring from templates with a designer-to-director approval trail and versions; a live rule change the director makes once and every status follows; the director's view (targets, member needs, region status, participation, course results, budget as percent of plan, staff capacity with no scores); "How it connects"; the demo script.
- **Phase 5, the course assistant:** design only, in `docs/03-assistant-design.md`. Nothing is built or turned on.
- **Phase 6, the case:** "What TASB would own" page and documents 04 to 08 (security and privacy, migration and integration, roadmap, ownership case, leave-behind); more questions in `QUESTIONS-FOR-TASB.md`.

Checks: unit tests, type check, lint and the production build pass locally; end-to-end tests with axe accessibility checks run in CI. Browser state that would need a database (outside credit, course progress, check-ins, a rule change, a draft course) is kept in browser cookies and resets when cleared.

Not yet run: Lighthouse; an independent accessibility audit.

## Go-live reminder

**Go-live requires an active database.** The demo runs on in-memory synthetic data. Before anything goes live with real users or real records: create a Supabase project (or the TASB-approved Postgres host), apply `supabase/migrations/0001_init.sql`, set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, and run `npm run seed`. The in-memory mode resets on every deploy and cannot store new records.
