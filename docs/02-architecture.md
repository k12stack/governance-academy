# Governance Academy (demo): architecture

## Part A. Demo architecture

```
Browser ──► Vercel (Next.js App Router, server components and route handlers)
              │  access-code gate (signed cookie), persona cookie
              │  lib/data: the only module that reads data; enforces persona scope
              ▼
           Supabase Postgres (RLS on, no anon policies; service role server-only)
           Supabase Storage (placeholder video, captions, documents, certificates)
```

- **Hosting:** `tasb-demo.k12stack.org` (env `SITE_HOST`) on Vercel; CNAME added at GoDaddy by the owner.
- **Gate:** one shared access code (`ACCESS_CODE`); `noindex, nofollow` meta and `X-Robots-Tag` header on every response.
- **Personas, not accounts:** a "View as" switcher sets a signed persona cookie. No sign-up, no password field.
- **Data access:** server-side only through `lib/data`, which takes the persona and filters to its scope (own record; own district; BDS all).
- **Requirement engine:** `lib/engine/evaluate(trustee, records, rules, asOfDate)`, a pure function with unit tests. Rules are rows with `effective_from`, `effective_to`, `source_url`, `verified_on`.
- **Ledger:** append-only `learning_records`, shaped like xAPI statements. The LMS writes to it; nothing else grants course credit.
- **Demo clock:** dates stored as offsets from a demo date; `DEMO_TODAY` pins it.
- **Assistant:** off (`ASSISTANT_ENABLED=false`); Phase 5 only.
- **Quality gates in CI:** typecheck, lint, unit tests, Playwright end-to-end, axe, banner-and-noindex check on every route.

## Part B. Production target (proposal only)

| Concern | Production approach |
| --- | --- |
| Identity | OIDC or SAML single sign-on from TASB's member login; BDS staff through TASB's workforce identity |
| Authorization | Roles from identity claims; Postgres RLS policies per role (written in `04-security-privacy.md`) |
| Content | Native courses authored in-platform; existing packages imported via SCORM 1.2/2004 or xAPI, or linked out during transition |
| Interoperability | xAPI statements out to a learning record store if TASB wants one; LTI 1.3 to launch external tools; CSV and API exports for districts |
| Records | Platform is TASB's record of TASB-delivered learning; districts export or sync to their official record |
| Hosting | Decided by TASB IT; the code runs on any Postgres and Node host |
| Assurance | Security review, accessibility audit, backups with tested restore, audit log of every record change |

## Entity relationship diagram

```mermaid
erDiagram
  REGION ||--o{ DISTRICT : contains
  DISTRICT ||--o{ TRUSTEE : seats
  TRUSTEE ||--o{ BOARD_ROLE : holds
  TRUSTEE ||--o{ LEARNING_RECORD : earns
  REQUIREMENT ||--o{ REQUIREMENT_VERSION : versioned_as
  REQUIREMENT_VERSION }o--o{ CREDIT_CATEGORY : satisfied_by
  COURSE ||--o{ COURSE_VERSION : versioned_as
  COURSE_VERSION ||--o{ LESSON : contains
  COURSE_VERSION }o--|| CREDIT_CATEGORY : earns
  COURSE_VERSION }o--o{ COMPETENCY : aligned_to
  COURSE_VERSION ||--o{ APPROVAL_EVENT : reviewed_by
  TRUSTEE ||--o{ ENROLLMENT : takes
  ENROLLMENT }o--|| COURSE_VERSION : of
  ENROLLMENT ||--o{ LESSON_PROGRESS : tracks
  ENROLLMENT ||--o| CERTIFICATE : yields
  PROGRAM ||--o{ COHORT : runs
  COHORT ||--o{ COHORT_COMPONENT : includes
  COHORT_COMPONENT ||--o{ SESSION : schedules
  SESSION ||--o{ ATTENDANCE : records
  COHORT ||--o{ COHORT_MEMBER : enrolls
  PROVIDER ||--o{ CERTIFICATE : signs
  PROVIDER ||--o{ SESSION : delivers
  STAFF ||--o{ ENGAGEMENT : assigned
  ENGAGEMENT }o--|| DISTRICT : serves
  ENROLLMENT ||--o| EVALUATION_RESPONSE : rated_by
  DIVISION_TARGET ||--o{ TARGET_ACTUAL : measured_by
  BUDGET_LINE ||--o{ BUDGET_ACTUAL : spent_as
  LEARNING_RECORD }o--o| CERTIFICATE : evidenced_by
```

Key fields:

- `learning_records`: `actor_trustee_id`, `verb` (completed, attended, passed), `object_type`, `object_id`, `credit_category`, `hours`, `completed_on`, `source_system` (academy_lms, tasb_event, non_tasb_provider, esc, district, tea_learn, legacy_import), `provider_id`, `entered_by_persona`, `synthetic`.
- `requirement_versions`: `code`, `applies_to` (first_year, experienced, board_president, all), `window_kind` (days_from_start, annual_anniversary, biennial_anniversary, per_session), `window_days`, `min_hours`, `max_online_hours`, `max_self_instruction_hours`, `delivery_constraint`, `effective_from`, `effective_to`, `source_url`, `verified_on`.
- `providers`: `kind` (registered, authorized, esc, district, tea), `registration_number`, `renews_on`. Every certificate shows the number.

## Role matrix

| Capability | New / experienced trustee | Board president | Recordkeeper | BDS consultant | Instructional designer | BDS director |
| --- | --- | --- | --- | --- | --- | --- |
| Own record and status | ✓ | ✓ | — | — | — | — |
| Take courses, attend sessions | ✓ | ✓ | — | — | — | — |
| Board grid for own district | — | ✓ read | ✓ | ✓ assigned | — | ✓ |
| Enter outside credit | — | — | ✓ | — | — | — |
| Pre-election announcement report | — | ✓ read | ✓ | — | — | ✓ |
| Cohort roster and attendance | — | — | — | ✓ | — | ✓ |
| Author and submit courses | — | — | — | — | ✓ | — |
| Approve and publish courses | — | — | — | — | — | ✓ |
| Edit requirement rules | — | — | — | — | — | ✓ |
| Division view, targets, budget | — | — | — | — | — | ✓ |

## Integration table

| System | Direction | Options | What TASB would supply |
| --- | --- | --- | --- |
| TASB member login | In | OIDC or SAML SSO | Identity provider metadata; member and district claims |
| Online Learning Center | Both, during transition | SCORM or xAPI export of courses; link-out with SSO; completion feed via xAPI or CSV | Course packages; completion export |
| myCEC (TASB event credit) | In | API or scheduled CSV | Event credit feed |
| CECRS | Out and in | CSV export to district; optional API | Field mapping; decision on which system is source of truth for TASB credit |
| TEA Learn | In | Certificate upload or CSV by recordkeeper | None (public certificates) |
| Event registration | In | API or CSV of rosters | Roster feed for TTI, SLI, txEDCON |
| District records | Out | CSV and PDF exports for official record and minutes | None |
| Finance system | In (director view only) | Monthly CSV of division actuals | Account mapping |
