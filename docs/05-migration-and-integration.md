# Migration and integration

Status: plan. It assumes nothing about how TASB's current systems are built; the open points are listed in `QUESTIONS-FOR-TASB.md`. The aim is a move with no lost credit, no gap in service for trustees, and a decision point before each step.

## Principles

- **Run beside, then replace.** The new platform runs alongside the current learning system until each part has proved itself.
- **One source of truth at a time** for each kind of record, decided in writing before data moves.
- **Open formats.** Courses move as SCORM or xAPI packages where they can; records move as CSV or xAPI statements.
- **Every stage ends with a go or no-go decision** by the BDS director.

## Courses

Each existing course takes one of three paths, chosen course by course with the instructional designers:

| Path | When it fits | What happens |
| --- | --- | --- |
| Import | The course exports cleanly as a SCORM or xAPI package | The package plays in the new player; completions post to the learning record |
| Re-author | The content is short, out of date, or needs captions and transcripts for WCAG 2.2 AA | Rebuilt in the authoring tool, with objectives mapped to competencies |
| Link out | The course is hard to move and still current | The catalog links to it with single sign-on; completions come back by xAPI or a scheduled file until it is re-authored |

## Credit history

1. Agree the field mapping for a learning record (trustee, course or event, provider, hours, date, category, source).
2. Export history from each current source TASB names: the learning center, event credit and any district reports.
3. Load into a staging copy, then compare totals per trustee and per category against the source. Any difference is explained before go-live.
4. Keep imported rows marked with their source so a district can trace any record.

## Integrations

The integration table in `docs/02-architecture.md` lists each connection. The order below starts with the ones trustees notice first.

1. TASB member login (single sign-on).
2. Event rosters and event credit, so in-person sessions post credit automatically.
3. Completion feed from any course that is linked out.
4. District exports (CSV and PDF) for the official record and board minutes.
5. Any API to district records systems, only where a district asks.

## Stages and decisions

| Stage | What runs | Go or no-go question |
| --- | --- | --- |
| 1. Pilot | A few districts and one region use the record and the catalog; the current system stays the record of truth | Do pilot districts' statuses match their own records? Do trustees and recordkeepers find it easier? |
| 2. Parallel | All districts can use the new record; new courses are authored in the new tool; credit posts to both systems | Have credit totals matched for a full reporting window? Is support load manageable? |
| 3. Switch | The new platform becomes the record of truth for TASB-delivered credit; the current system is read-only for history | Has every course been imported, re-authored or linked? Has the director signed off the reconciliation? |
| 4. Retire | Remaining linked-out courses are moved; the old system is closed on TASB's schedule | Is all history exported and checked? |

Each stage can stop or roll back without losing a record, because the current system stays authoritative until stage 3.
