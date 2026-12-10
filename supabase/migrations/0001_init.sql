-- Governance Academy (demo): initial schema.
-- Every table carries synthetic = true. RLS is on everywhere with no anon policies:
-- the app reads only on the server with the service role (DECISIONS.md).

create table public.regions (
  code text primary key check (code in ('A','B','C','D')),
  label text not null,
  synthetic boolean not null default true
);

create table public.districts (
  id text primary key,
  name text not null unique,
  region text not null references public.regions(code),
  board_size int not null default 7,
  synthetic boolean not null default true
);

create table public.trustees (
  id text primary key,
  district_id text not null references public.districts(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  office text not null check (office in ('president','vice_president','secretary','member')),
  start_offset_days int not null,
  synthetic boolean not null default true
);
create index trustees_district_idx on public.trustees(district_id);

create table public.providers (
  id text primary key,
  name text not null,
  kind text not null check (kind in ('registered','authorized','esc','district','tea')),
  registration_number text,
  renews_offset_days int,
  synthetic boolean not null default true
);

create table public.requirements (
  code text primary key,
  synthetic boolean not null default true
);

create table public.requirement_versions (
  id bigint generated always as identity primary key,
  code text not null references public.requirements(code) on delete cascade,
  title text not null,
  audience text not null check (audience in ('first_year','experienced','board_president','all')),
  window_kind text not null check (window_kind in ('days_from_start','first_year','annual_anniversary','biennial_anniversary','per_session')),
  window_days int,
  min_hours numeric(5,2) not null,
  credit_category text not null,
  delivered_by text not null,
  notes text,
  assumption text,
  effective_from date not null,
  effective_to date,
  source_url text not null,
  verified_on date not null,
  synthetic boolean not null default true,
  unique (code, effective_from)
);

create table public.learning_records (
  id text primary key,
  trustee_id text not null references public.trustees(id) on delete cascade,
  verb text not null check (verb in ('completed','attended','passed')),
  object_type text not null check (object_type in ('course','session','external_training')),
  object_title text not null,
  credit_category text not null,
  hours numeric(5,2) not null check (hours > 0),
  completed_offset_days int not null,
  source_system text not null check (source_system in ('academy_lms','tasb_event','non_tasb_provider','esc','district','tea_learn','legacy_import')),
  provider_id text references public.providers(id),
  entered_by text not null check (entered_by in ('system','trustee','recordkeeper')),
  created_at timestamptz not null default now(),
  synthetic boolean not null default true
);
create index learning_records_trustee_idx on public.learning_records(trustee_id);

-- The ledger is append-only.
create function public.forbid_ledger_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'learning_records is append-only';
end;
$$;
create trigger learning_records_append_only
  before update or delete on public.learning_records
  for each row execute function public.forbid_ledger_change();

create table public.staff (
  id text primary key,
  first_name text not null,
  last_name text not null,
  role text not null check (role in ('consultant','instructional_designer','director','coordinator')),
  title text not null,
  synthetic boolean not null default true
);

-- LMS, programs, director view: created now so later phases only add data.
create table public.competencies (
  id text primary key,
  label text not null,
  synthetic boolean not null default true
);

create table public.courses (
  id text primary key,
  slug text not null unique,
  synthetic boolean not null default true
);

create table public.course_versions (
  id text primary key,
  course_id text not null references public.courses(id) on delete cascade,
  version int not null,
  title text not null,
  summary text not null,
  credit_category text not null,
  credit_hours numeric(5,2) not null,
  status text not null check (status in ('draft','in_review','approved','published','retired')),
  provider_id text references public.providers(id),
  playable boolean not null default false,
  synthetic boolean not null default true,
  unique (course_id, version)
);

create table public.course_competencies (
  course_version_id text references public.course_versions(id) on delete cascade,
  competency_id text references public.competencies(id) on delete cascade,
  primary key (course_version_id, competency_id)
);

create table public.lessons (
  id text primary key,
  course_version_id text not null references public.course_versions(id) on delete cascade,
  position int not null,
  kind text not null check (kind in ('video','document','check')),
  title text not null,
  body jsonb not null default '{}'::jsonb,
  synthetic boolean not null default true
);

create table public.approval_events (
  id bigint generated always as identity primary key,
  course_version_id text not null references public.course_versions(id) on delete cascade,
  action text not null check (action in ('submitted','approved','changes_requested','published')),
  actor_staff_id text references public.staff(id),
  note text,
  at_offset_days int not null,
  synthetic boolean not null default true
);

create table public.enrollments (
  id text primary key,
  trustee_id text not null references public.trustees(id) on delete cascade,
  course_version_id text not null references public.course_versions(id),
  started_offset_days int not null,
  completed_offset_days int,
  synthetic boolean not null default true
);

create table public.lesson_progress (
  enrollment_id text references public.enrollments(id) on delete cascade,
  lesson_id text references public.lessons(id) on delete cascade,
  completed boolean not null default false,
  score numeric(5,2),
  primary key (enrollment_id, lesson_id)
);

create table public.certificates (
  id text primary key,
  enrollment_id text not null unique references public.enrollments(id),
  verification_code text not null unique,
  provider_id text not null references public.providers(id),
  issued_offset_days int not null,
  synthetic boolean not null default true
);

create table public.instructor_questions (
  id bigint generated always as identity primary key,
  course_version_id text not null references public.course_versions(id) on delete cascade,
  trustee_id text references public.trustees(id),
  question text not null,
  answer text,
  synthetic boolean not null default true
);

create table public.programs (
  id text primary key,
  name text not null,
  stage int not null check (stage between 1 and 3),
  synthetic boolean not null default true
);

create table public.cohorts (
  id text primary key,
  program_id text not null references public.programs(id),
  label text not null,
  starts_offset_days int not null,
  lead_staff_id text references public.staff(id),
  synthetic boolean not null default true
);

create table public.cohort_components (
  id text primary key,
  cohort_id text not null references public.cohorts(id) on delete cascade,
  position int not null,
  kind text not null check (kind in ('module','live_session','coaching','in_district')),
  title text not null,
  credit_hours numeric(5,2) not null default 0,
  synthetic boolean not null default true
);

create table public.cohort_members (
  cohort_id text references public.cohorts(id) on delete cascade,
  trustee_id text references public.trustees(id) on delete cascade,
  primary key (cohort_id, trustee_id)
);

create table public.sessions (
  id text primary key,
  component_id text references public.cohort_components(id) on delete cascade,
  title text not null,
  at_offset_days int not null,
  provider_id text references public.providers(id),
  check_in_code text,
  synthetic boolean not null default true
);

create table public.attendance (
  session_id text references public.sessions(id) on delete cascade,
  trustee_id text references public.trustees(id) on delete cascade,
  checked_in boolean not null default true,
  primary key (session_id, trustee_id)
);

create table public.engagements (
  id text primary key,
  staff_id text not null references public.staff(id),
  district_id text not null references public.districts(id),
  kind text not null,
  at_offset_days int not null,
  synthetic boolean not null default true
);

create table public.evaluation_responses (
  id bigint generated always as identity primary key,
  enrollment_id text references public.enrollments(id) on delete cascade,
  answers jsonb not null,
  comment text,
  synthetic boolean not null default true
);

create table public.division_targets (
  id text primary key,
  label text not null,
  target numeric not null,
  unit text not null,
  synthetic boolean not null default true
);

create table public.target_actuals (
  target_id text references public.division_targets(id) on delete cascade,
  period text not null,
  actual numeric not null,
  primary key (target_id, period)
);

create table public.budget_lines (
  id text primary key,
  label text not null,
  budget numeric not null,
  synthetic boolean not null default true
);

create table public.budget_actuals (
  line_id text references public.budget_lines(id) on delete cascade,
  period text not null,
  actual numeric not null,
  primary key (line_id, period)
);

-- Row level security on every table; no policies for anon or authenticated.
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
end $$;
