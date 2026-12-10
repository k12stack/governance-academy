# TASB Board Development Services: current operating model

Verified 2026-12-10 from public sources only. Every claim is numbered to an entry in `SOURCES.md`. Nothing here comes from inside TASB.

## What BDS does

Board Development Services helps district governance teams through three kinds of service: training, consulting and information resources [S1]. It runs five lines of work.

| Line | What it is | Delivery | Source |
| --- | --- | --- | --- |
| Texas Trustee Institute (TTI) | Foundational program for first-year trustees: role of a trustee, governance and student outcomes | Two-day in-person program at Summer Leadership Institute and txEDCON; condensed 3.5 to 4 hour version at spring regional workshops; standalone sessions in Austin (next: January 2027) | S5, S6, S7, S17 |
| Board Officer Institute (BOI) | Program for current and aspiring board officers | Six weeks, twice a year (next: January 25, 2027). Weekly module in the Online Learning Center plus a 45-minute live discussion; three one-hour one-on-one coaching sessions; optional three-hour whole-board session. Up to 17 credit hours | S4 |
| Leadership TASB (LTASB) | Selective yearlong program for experienced trustees; graduates earn the Master Trustee designation | Cohort of up to 36. Five 2-to-3-day sessions around the state, from txEDCON in the fall to Summer Leadership Institute in June. Applicants must show they met minimum required training | S8, S9 |
| Online Learning Center (OLC) | On-demand courses grouped for new trustees, experienced trustees and board officers; other TASB divisions also publish there | Self-paced; trustees sign in with their TASB login and OLC credit posts to their credit report | S10 |
| Consulting and coaching | In-district planning, team building, continuing education, transition workshops, board self-assessment, operating procedures, superintendent evaluation process, facilitation; one-on-one board coaching | In person in districts; remote coaching | S11, S12 |

BDS also presents at TASB events (Summer Leadership Institute, txEDCON, spring workshops), publishes governance resources and maintains the BDS website [S1, S6].

## The trustee journey BDS already describes

A 2025 BDS presentation frames development as three stages, with approximate annual reach [S2]:

1. **Discover your role on your board** — TTI, about 500 trustees.
2. **Enhance your leadership on your board** — BOI, about 175.
3. **Expand your leadership beyond your board** — LTASB, 33 to 36.

The demo uses this three-stage journey as its backbone. It is BDS's own model, not one invented for the demo.

## How training credit is recorded today

Three paths exist, run by different people [S3, S13, S14]:

| Path | Who records it | Covers |
| --- | --- | --- |
| OLC course completion | Automatic, under the trustee's TASB login | TASB online courses |
| myCEC | Trustee self-reports, at the event or within 24 hours; later entries need a manual request with about 48 hours' processing | TASB events |
| CECRS | Superintendent or administrative assistant | Non-TASB training; credit reports for the board |

**The district, not TASB, is the official recordkeeper.** TASB says CECRS should not serve as the district's official record, and asks trustees to hand the recordkeeper copies of their training documentation [S14].

## What the law requires (19 TAC 61.1, as amended effective August 25, 2025)

Requirements grew in 2025 and 2026. TASB's summary page was updated September 21, 2026 [S15]; the rule text is from TEA's June 2026 update [S16].

| Requirement | First year | After first year | Delivered by |
| --- | --- | --- | --- |
| Open Meetings Act | 1–2 hours, first 90 days | — | OLC or registered provider |
| Public Information Act | 1–2 hours, first 90 days (may be delegated) | — | Various |
| Local district orientation | 3 hours, first 120 days | — | District |
| Texas Education Code orientation | 3 hours, first 120 days | — | Education service center |
| Evaluating and improving student outcomes | 3 hours, first 120 days | 3 hours by the second anniversary of the last one | Authorized provider |
| Child abuse and trafficking prevention | 1 hour, first 120 days | 1 hour every two years | Registered provider |
| School safety | 2 hours, first 120 days | 2 hours every two years | TEA Learn |
| Parental rights (19 TAC 61.4, effective June 11, 2026) | 5 hours, first 120 days | 3 hours annually | TEA Learn |
| Cybersecurity | Within first year; hours vary | Annual | Provider certified by the Texas Cyber Command (new, effective September 1, 2026) |
| Artificial intelligence | Within first year; hours vary | Annual | TASB or provider registered with the Department of Information Resources |
| Team building with superintendent | 3 hours | 3 hours annually; whole board and superintendent together | Registered provider |
| Additional continuing education | 10 hours | 5 hours annually; up to 5 online, up to 1 self-instructional | Various |
| Board president | Presiding-officer leadership CE as part of the annual hours | Same | Various |
| Legislative update | After each session with education legislation | Same | ESC or registered provider |

Rules that shape software, from the rule text [S16]:

- **No fixed training year.** Deadlines run from each trustee's election or appointment date and from the anniversary of prior training. Candidates may finish four components up to a year before taking office.
- **Public accountability.** At the last regular meeting before a trustee election, the board president announces each member as completed, exceeded or deficient. Minutes record it. If anyone is deficient, the district posts those minutes on its website within 10 business days and keeps them up until the trustee complies.
- **Online course design is regulated.** Online CE must include interactive activities with feedback and a way to interact with the instructor.
- **Providers are individuals.** Only individuals can register as providers; registration needs a background check and renews every three years. Every certificate must carry the provider's registration or authorization number.
- **At least half of CE must come from outside the district.**

## Observations that matter for the demo

1. The trustee's record is split across three systems and two organizations, and the official copy lives with the district.
2. Requirements now change every few months, from several agencies (SBOE, TEA, Texas Cyber Command, DIR).
3. BOI is already blended (online modules, live sessions, coaching, in-district work), so the LMS must handle mixed program components, not only courses.
4. LTASB eligibility depends on training compliance, so the record and the programs are already linked by policy, though not by software.
5. Certificates must carry an individual provider's number, so the data model needs a provider registry.
