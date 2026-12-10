# Decisions log

| Date | Decision | Why |
| --- | --- | --- |
| 2026-12-10 | Hostname `tasb-demo.k12stack.org` | Underscores are invalid in hostnames |
| 2026-12-10 | Pitch is ownership; no prices or savings claims | Owner's direction |
| 2026-12-10 | Requirement windows computed per trustee from start date and prior-completion anniversaries, not a calendar year | 19 TAC 61.1 defines no training year (S16) |
| 2026-12-10 | Add `tea_learn` as a ledger source system | School safety and parental rights are delivered through TEA Learn (S15) |
| 2026-12-10 | Add a `providers` registry; certificates show the provider number | Rule (i) requires the number on proof of completion (S16) |
| 2026-12-10 | Every online course has an instructor question thread | Online CE must allow interaction with the instructor (S16) |
| 2026-12-10 | Programs are made of mixed components (module, live session, coaching, in-district session) | BOI is blended (S4) |
| 2026-12-10 | LTASB application shows an automatic training-compliance check | LTASB eligibility requires minimum training (S8) |
| 2026-12-10 | District view produces the pre-election announcement, minutes wording and website-posting reminder | Rule (k) (S16) |
| 2026-12-10 | No access gate; the site is public but excluded from search (meta, header, robots.txt) | Owner's direction |
| 2026-12-10 | Next.js 16.5 with Cache Components off | Every page reads the persona cookie; keeps the switcher simple for later phases |
| 2026-12-10 | Demo runs without Supabase; data module serves the synthetic dataset from memory. **Go-live requires an active database.** | Owner's direction; Supabase free plan at its two-project limit |
| 2026-12-10 | System font stacks (serif headings, humanist sans body) instead of web fonts | No build-time font download; fast and reliable |
| 2026-12-10 | All 12 district names searched; no Texas district uses any of them | Rule R2 |
| 2026-12-10 | Requirement rules are versioned rows; the version in effect on a date applies, and rules that existed before their current text are treated as continuing | Rule changes become data, not code (cybersecurity change Sept 1, 2026) |
| 2026-12-10 | Outside credit entered by the recordkeeper is kept in a browser cookie for a day | No database in the demo (owner's direction) |
| 2026-12-10 | Persona scope (own record, own board, region, all boards) is enforced on the server for pages and export | Role matrix in docs/02-architecture.md |
| 2026-12-10 | Course progress, completions, attendance and evaluations are kept in a browser cookie for a day | No database in the demo (owner's direction); a production build writes them to the ledger tables |
| 2026-12-10 | Six playable courses; the other 34 catalog items are cards | Brief section 7 |
| 2026-12-10 | Video lessons use one 20-second placeholder clip with WebVTT captions built from each lesson's transcript, and the transcript shown under the player | Rule R8; real lessons would be recorded by BDS |
| 2026-12-10 | Check-in codes open on the session day only and are shown to the consultant and the director | Screen H; codes are synthetic |
| 2026-12-10 | The live rule edit changes the minimum hours of a rule's current version for this browser only, shown on the rules page | Section 10 point 3; production writes a new versioned rule row with a start date and source |
| 2026-12-10 | Authoring keeps one course draft per browser, with up to four objectives, three lessons and three check questions; the published course is shown in the catalog and as a preview, not as a playable course | Keeps the cookie small; the playable loop is already proven in phase 3 |
| 2026-12-10 | The director's view shows the division budget as a percent of plan only, with no dollar amounts | Section 10 forbids dollar figures anywhere |
| 2026-12-10 | Requirement status on the director's view is computed from the same engine and rules as the trustee record; participation, course funnel, seeded evaluations, budget and capacity are synthetic and labelled | Brief section 7 |
| 2026-12-10 | Consultant capacity shows days assigned against days available; no individual scores or rankings | Section 3 |
| 2026-12-10 | The instructional designer drafts and submits; the BDS director approves, publishes and edits rules | Role matrix in docs/02-architecture.md |
