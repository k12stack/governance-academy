# Governance Academy (demo): product requirements

Candidate demonstration by Thomas Lawing, built on K12stack. Not a TASB product. If the author joins TASB, this is proposed to be built and owned by TASB.

## 1. Problem

A Texas trustee's development is spread across separate places: TASB events, Online Learning Center courses, myCEC self-reporting, the district's CECRS entries, TEA Learn and ESC sessions. The district holds the official record. Requirements now change several times a year and run on each trustee's own anniversaries, not a calendar year. Nobody (trustee, recordkeeper or BDS) has one current answer to "is this trustee on track, and what should they do next?"

For BDS, program data, course results, member needs and staff capacity live in different tools, so the director cannot see the division in one place.

## 2. Users

| Persona | Goal | Today's pain |
| --- | --- | --- |
| New trustee (month 2) | Meet the 90- and 120-day deadlines and learn the role | Ten-plus requirements from five providers, no single checklist |
| Experienced trustee | Stay compliant, grow toward officer or LTASB | Anniversary-based deadlines are hard to track |
| Board president | Make the required pre-election announcement accurately; lead the board's development | Assembling status by hand |
| District recordkeeper | Keep the official record; produce the announcement and minutes | Re-entering credit; chasing documentation |
| BDS consultant | Deliver programs and coaching; spot boards that need help | Cohort data and board history scattered |
| BDS instructional designer | Build and update courses quickly when law changes | Authoring, approval and publishing are separate steps |
| BDS director | Run the division to targets, budget and member need | No single view across OLC, TTI, BOI, LTASB and consulting |

## 3. What the demo must prove

**P1. One record.** A trustee sees every requirement that applies to them, the status of each with its due date, the next best step and their place on the TTI → BOI → LTASB journey. The recordkeeper and BDS see the same truth.

**P2. An in-house LMS that closes the loop.** Enroll, learn, pass, receive a certificate carrying the provider's number, and the credit posts to the record with no reporting step. Live and blended sessions (BOI) post credit on attendance.

**P3. A director's view.** Member needs, program results, performance targets and budget against actuals on one screen, all synthetic.

**Ownership.** A page shows six things TASB would control, each linked to the screen that proves it. No prices or savings claims anywhere.

## 4. MVP scope

Built and working on synthetic data:

- **Record (P1):** trustee home, learning record with print and export, pathways, district board grid, credit entry for outside training, pre-election announcement report with minutes-ready wording.
- **LMS (P2):** catalog, course page, lesson player (video with captions and transcript, document, knowledge check), resume, certificate with verification ID and provider number, instructor question thread on every online course, instructor-led session with check-in, one BOI cohort with modules, live sessions and coaching, minimal authoring with approval and versions, course evaluation.
- **Director (P3):** one-screen division view, member-needs panel.
- **Explainers:** how it connects to existing systems; what TASB would own.

Designed on paper only: SCORM and xAPI import, SSO with TASB identity, AI-assisted curriculum drafting, registration and payment, coaching requests, publications library.

## 5. Non-goals

Real sign-in, email, payments, a SCORM player, native apps, individual staff scoring, any real member data, any comment on TASB's current systems or vendors.

## 6. Success measures for the demo

| Measure | Target |
| --- | --- |
| Demo script runs end to end | 7 minutes, no dead ends |
| Completing a course changes a trustee's status | Proven by an automated end-to-end test |
| Editing one rule re-evaluates every trustee | Shown live |
| Accessibility | WCAG 2.2 AA; axe clean; Lighthouse accessibility ≥ 95 |
| Mobile | Every screen usable at 380 px |
| Fabrication | Zero unsourced legal or program claims |

Measures a production pilot would use (stated, not measured in the demo): share of trustees on track, time from rule change to updated status, recordkeeper time per announcement, course build cycle time, evaluation scores.

## 7. Assumptions

See `ASSUMPTIONS.md`. The main ones: TASB's identity system can act as an SSO provider; existing courses can be exported as SCORM or re-authored; the district remains the official recordkeeper and the platform supports rather than replaces that role.

## 8. Risks

| Risk | Mitigation |
| --- | --- |
| Demo read as presumptuous or as criticism of current staff and systems | "Candidate demonstration" banner; no comments on current systems; framed as additive |
| Legal inaccuracy in requirement logic | Rules as dated, sourced data; every status links to its rule; "educational summary" notice |
| Requirements change again before an interview | Rule table edited in minutes; verified-on date shown |
| Perceived dependence on one builder | Ownership page names what ownership requires: product owner, maintainer, reviews, succession |
| Separation from current employer questioned | Personal time, accounts and devices; synthetic data only |

## 9. Decisions TASB would have to make before any production work

1. Whether to own a platform at all, and the governance for it (product owner, IT partnership).
2. Identity: SSO from the TASB login; data-sharing terms with districts.
3. Content: migrate, re-author or link out for each existing course.
4. Records: how platform records relate to the district's official record and to CECRS.
5. Provider registration: which individuals' numbers appear on which certificates.
6. Security and accessibility review before any trustee data is stored.
