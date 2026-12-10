# The ownership case

Proposed: if the author joins TASB, this would be built and owned by TASB. The case rests on ownership, not on any comparison. Each point below names the working screen in the demo that shows it.

1. **The trustee experience.** BDS decides the design, the accessibility standard, the roadmap and the pace of change for every screen a trustee uses. See `/record` and `/catalog/c-ai`.
2. **The data.** Every learning record, certificate, evaluation and rule lives in a TASB database and exports in open formats, xAPI and CSV. See `/record/history`.
3. **The rules.** When the Legislature or the State Board of Education changes a requirement, BDS edits one rule row and every trustee's status updates. See `/rules#edit`.
4. **The content.** Courses are authored, approved and versioned in-house on open standards, so content is never locked to one platform. See `/author`.
5. **The insight.** Member needs, program results and targets are answered from TASB's own data, without waiting on an export. See `/director`.
6. **The platform as a member service.** The same foundation could serve other TASB divisions and, later, districts. This is a possibility, not something the demo shows. See `/connects`.

## What ownership requires

- A named product owner in Board Development Services who sets priorities and signs off on releases.
- A maintainer, so fixes and rule changes happen on BDS's schedule.
- A security review before any real trustee record is stored (`docs/04-security-privacy.md`).
- An independent accessibility audit against WCAG 2.2 AA.
- Backups, with a tested restore.
- A succession plan and written runbooks, so the platform never depends on one person.

Before production work, TASB would also decide where the platform is hosted, how it connects to the TASB login, and how existing courses and credit history move (`docs/05-migration-and-integration.md`). Those choices are set out as questions, not assumed.
