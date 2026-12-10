# Security and privacy

Status: design for production. The demo stores no real data (rule R2) and has no sign-in; a persona picker stands in for identity. Nothing here is built against a live database yet.

## What the data is

| Class | Examples | Who should see it |
| --- | --- | --- |
| Trustee learning record | Courses, hours, certificates, outside credit, status | The trustee; their district's recordkeeper and board president (status only); the BDS consultant assigned to the district; the BDS director |
| Board-level status | The board grid, the pre-election announcement wording | The district's recordkeeper and board president; assigned consultant; director |
| Course content and versions | Lessons, questions, approval trail | Published versions: everyone signed in. Drafts: the instructional designers and the director |
| Program delivery | Cohort rosters, attendance, check-in codes | Cohort lead consultant and the director; a trustee sees only their own attendance |
| Evaluations | Course and session ratings, comments | Reported to the director in aggregate only; never tied to a named trustee on screen |
| Division management | Targets, budget lines as percent of plan, staff capacity | The director only. Staff appear only as capacity, never as individual scores |
| Rules | Requirement versions, hours, sources | Everyone can read; only the director edits |

ASSUMPTION: a trustee's training record may be subject to the Texas Public Information Act, and districts are the official recordkeepers. TASB counsel would confirm how records held by TASB are treated before launch.

## Identity

- Sign-in through the TASB member login over OIDC or SAML (see the integration table in `docs/02-architecture.md`). The app keeps no passwords.
- One mapping table links a signed-in user to what they are:

```sql
create table public.app_users (
  auth_user_id uuid primary key references auth.users(id) on delete cascade,
  kind text not null check (kind in ('trustee','district_staff','tasb_staff')),
  trustee_id text references public.trustees(id),
  district_id text references public.districts(id),
  district_role text check (district_role in ('recordkeeper','board_president')),
  staff_id text references public.staff(id)
);
```

- The mapping is written only by a server process using the service role key, from claims the identity provider sends. A user can never edit their own row.

## Helper functions

Small `stable security definer` functions keep every policy short and consistent. Each sets `search_path = public` and reads only `app_users` and assignment tables.

| Function | Returns |
| --- | --- |
| `app_trustee_id()` | The signed-in trustee's id, or null |
| `app_district_id()` | The district a trustee or district staff member belongs to |
| `app_district_role()` | `recordkeeper`, `board_president` or null |
| `app_staff_role()` | `consultant`, `instructional_designer`, `director` or null |
| `app_assigned_districts()` | For a consultant, the districts in their current engagements |
| `app_is_director()` | True for the BDS director |

## Policies by table

The migration already turns on row level security for every table with no policies, so nothing is readable until a policy says so. Production adds these. "Read" is `select`; "write" is `insert`, `update` and `delete` unless stated.

| Table | Read | Write |
| --- | --- | --- |
| `regions`, `districts`, `providers`, `requirements`, `requirement_versions`, `competencies` | Any signed-in user | `requirement_versions`: director only. The rest: service role only |
| `trustees` | Self; same district for recordkeeper and board president; assigned consultant; director | Service role only (from the identity feed) |
| `learning_records` | Same as `trustees`, joined on `trustee_id` | Insert: the district's recordkeeper for outside credit; the service role for completions and event credit. No updates; corrections are a new row that voids the old one |
| `enrollments`, `lesson_progress` | Self; director | Self, through server actions that check the course is published |
| `certificates` | Self; director; anyone through the verify page, which returns only valid or not valid and the course name | Service role only |
| `courses`, `course_versions`, `lessons`, `course_competencies` | Published versions: any signed-in user. Drafts: designers and director | Designers write drafts; status changes to approved or published: director only |
| `approval_events` | Designers and director | Insert only, by the server action that changes status; never updated or deleted |
| `programs`, `cohorts`, `cohort_components`, `sessions` | Any signed-in user, except a session's check-in code, which sits in a separate column hidden by a view from everyone but the cohort lead and director | Cohort lead consultant and director |
| `cohort_members`, `attendance` | Self; cohort lead; director | Attendance insert: self, only through the check-in action that verifies the code and the session window; cohort lead and director for corrections |
| `instructor_questions` | The asker; designers and director | Insert: the asker |
| `engagements` | The consultant on it; director | Director and the consultant on it |
| `evaluation_responses` | Director, through an aggregate view only | Insert: the trustee who completed the enrollment; no reads of single rows by anyone in the app |
| `staff` | Director; each staff member reads their own row | Service role only |
| `division_targets`, `target_actuals`, `budget_lines`, `budget_actuals` | Director only | Director only |

Example for the learning record:

```sql
create policy learning_records_read on public.learning_records for select to authenticated using (
  trustee_id = app_trustee_id()
  or app_is_director()
  or exists (
    select 1 from public.trustees t
    where t.id = learning_records.trustee_id
      and (
        (t.district_id = app_district_id() and app_district_role() is not null)
        or t.district_id = any (app_assigned_districts())
      )
  )
);
```

## Controls beyond policies

- **Secrets** live only in environment variables (rule R5): the database URL and keys, the identity provider secret, and `ANTHROPIC_API_KEY` if the assistant is turned on. The service role key is never sent to a browser.
- **Audit log.** Every write to a learning record, rule, course status or attendance correction writes who, what and when to an append-only table that only the director can read.
- **No individual staff scores.** Division views aggregate; capacity is shown as available time, not performance.
- **Exports** (CSV, xAPI-style JSON, PDF) run on the server and apply the same scope as the screen.
- **Assistant.** If the course assistant in `docs/03-assistant-design.md` is turned on, it reads only published course content and the asking trustee's own record, and conversation logs are kept only as long as TASB decides.
- **Backups** run daily with a tested restore at least each quarter.
- **Accessibility** is part of release: WCAG 2.2 AA with automated checks in CI and an independent audit before launch.

## Before any real record is stored

1. A security review of these policies with tests that sign in as each role and try to read what they should not.
2. A decision from TASB on hosting, data residency and retention.
3. Counsel's view on public information requests and on which system is the source of truth for TASB-delivered credit.
