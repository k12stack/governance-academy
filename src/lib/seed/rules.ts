/**
 * Requirement rules as data. Each row cites the public source it came from.
 * Verified 2026-12-10. See SOURCES.md (S15 = TASB summary, S16 = 19 TAC 61.1 text).
 * Values marked `assumption` are placeholders until a source confirms them (ASSUMPTIONS.md).
 */
export type Audience = "first_year" | "experienced" | "board_president" | "all";

export type WindowKind =
  | "days_from_start" // due N days after taking office
  | "first_year" // due by first anniversary
  | "annual_anniversary" // every year, measured from the trustee's anniversary
  | "biennial_anniversary" // every two years from the last completion
  | "per_session"; // after each legislative session

export type RequirementRule = {
  code: string;
  /** Rows with the same code are versions of one requirement; the version in effect on a date applies. */
  version: number;
  title: string;
  audience: Audience;
  windowKind: WindowKind;
  windowDays: number | null;
  minHours: number;
  creditCategory: string;
  deliveredBy: string;
  notes?: string;
  assumption?: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  /**
   * True when the requirement itself began on effectiveFrom. Otherwise effectiveFrom is only the
   * date of the current rule text, and the duty is treated as continuing from before it.
   */
  newRequirement?: boolean;
  sourceUrl: string;
  verifiedOn: string;
};

const S15 = "https://www.tasb.org/resources/current-trustee-training-requirements";
const S16 =
  "https://tea.texas.gov/laws-and-rules/sboe-rules-tac/sboe-tac-currently-effect/ch061a.pdf";
const V = "2026-12-10";

export const RULES: RequirementRule[] = [
  { version: 1, code: "OMA", title: "Open Meetings Act", audience: "first_year", windowKind: "days_from_start", windowDays: 90, minHours: 1, creditCategory: "oma", deliveredBy: "Online Learning Center or registered provider", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S15, verifiedOn: V },
  { version: 1, code: "PIA", title: "Public Information Act", audience: "first_year", windowKind: "days_from_start", windowDays: 90, minHours: 1, creditCategory: "pia", deliveredBy: "Various; may be delegated by district policy", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S15, verifiedOn: V },
  { version: 1, code: "LOCAL_ORIENT", title: "Local district orientation", audience: "first_year", windowKind: "days_from_start", windowDays: 120, minHours: 3, creditCategory: "local_orientation", deliveredBy: "School district", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S16, verifiedOn: V },
  { version: 1, code: "TEC_ORIENT", title: "Orientation to the Texas Education Code", audience: "first_year", windowKind: "days_from_start", windowDays: 120, minHours: 3, creditCategory: "tec_orientation", deliveredBy: "Education service center", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S16, verifiedOn: V },
  { version: 1, code: "STUDENT_OUTCOMES", title: "Evaluating and improving student outcomes", audience: "all", windowKind: "biennial_anniversary", windowDays: 120, minHours: 3, creditCategory: "student_outcomes", deliveredBy: "Authorized provider", notes: "First due within 120 days; then by the second anniversary of the last completion.", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S16, verifiedOn: V },
  { version: 1, code: "CHILD_ABUSE", title: "Preventing abuse and reporting misconduct", audience: "all", windowKind: "biennial_anniversary", windowDays: 120, minHours: 1, creditCategory: "child_abuse", deliveredBy: "Registered provider", notes: "First due within 120 days; then every two years.", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S16, verifiedOn: V },
  { version: 1, code: "SCHOOL_SAFETY", title: "School safety", audience: "all", windowKind: "biennial_anniversary", windowDays: 120, minHours: 2, creditCategory: "school_safety", deliveredBy: "TEA Learn", notes: "First due within 120 days; then every two years.", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S15, verifiedOn: V },
  { version: 1, code: "PARENTAL_RIGHTS_INITIAL", newRequirement: true, title: "Parental rights (initial)", audience: "first_year", windowKind: "days_from_start", windowDays: 120, minHours: 5, creditCategory: "parental_rights", deliveredBy: "TEA Learn", notes: "19 TAC 61.4, effective June 11, 2026.", assumption: "A2", effectiveFrom: "2026-06-11", effectiveTo: null, sourceUrl: S15, verifiedOn: V },
  { version: 1, code: "PARENTAL_RIGHTS_ANNUAL", newRequirement: true, title: "Parental rights (annual)", audience: "experienced", windowKind: "annual_anniversary", windowDays: null, minHours: 3, creditCategory: "parental_rights", deliveredBy: "TEA Learn", assumption: "A2", effectiveFrom: "2026-06-11", effectiveTo: null, sourceUrl: S15, verifiedOn: V },
  { version: 1, code: "CYBER", title: "Cybersecurity", audience: "all", windowKind: "annual_anniversary", windowDays: null, minHours: 1, creditCategory: "cybersecurity", deliveredBy: "Certified cybersecurity training program", notes: "Version in effect before the September 1, 2026 change.", assumption: "A8", effectiveFrom: "2025-08-25", effectiveTo: "2026-08-31", sourceUrl: S15, verifiedOn: V },
  { version: 2, code: "CYBER", title: "Cybersecurity", audience: "all", windowKind: "annual_anniversary", windowDays: null, minHours: 1, creditCategory: "cybersecurity", deliveredBy: "Provider certified by the Texas Cyber Command", notes: "Certified-provider rule new, effective September 1, 2026.", assumption: "A1", effectiveFrom: "2026-09-01", effectiveTo: null, sourceUrl: S15, verifiedOn: V },
  { version: 1, code: "AI", newRequirement: true, title: "Artificial intelligence", audience: "all", windowKind: "annual_anniversary", windowDays: null, minHours: 1, creditCategory: "artificial_intelligence", deliveredBy: "TASB or provider registered with the Department of Information Resources", assumption: "A1", effectiveFrom: "2026-09-01", effectiveTo: null, sourceUrl: S15, verifiedOn: V },
  { version: 1, code: "TEAM_BUILDING", title: "Team building with the superintendent", audience: "all", windowKind: "annual_anniversary", windowDays: null, minHours: 3, creditCategory: "team_building", deliveredBy: "Registered provider; whole board and superintendent", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S16, verifiedOn: V },
  { version: 1, code: "ADDL_CE_FIRST", title: "Additional continuing education (first year)", audience: "first_year", windowKind: "first_year", windowDays: null, minHours: 10, creditCategory: "additional_ce", deliveredBy: "Various", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S16, verifiedOn: V },
  { version: 1, code: "ADDL_CE_ANNUAL", title: "Additional continuing education (annual)", audience: "experienced", windowKind: "annual_anniversary", windowDays: null, minHours: 5, creditCategory: "additional_ce", deliveredBy: "Various; up to 5 hours online, up to 1 self-instructional", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S16, verifiedOn: V },
  { version: 1, code: "PRESIDENT_CE", title: "Board president leadership", audience: "board_president", windowKind: "annual_anniversary", windowDays: null, minHours: 1, creditCategory: "president_leadership", deliveredBy: "Various; counts within the annual hours", assumption: "Hours not specified by rule; 1 hour used for display", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S16, verifiedOn: V },
  { version: 1, code: "LEG_UPDATE", title: "Update to the Texas Education Code", audience: "all", windowKind: "per_session", windowDays: null, minHours: 1, creditCategory: "legislative_update", deliveredBy: "ESC or registered provider", assumption: "A3", effectiveFrom: "2025-08-25", effectiveTo: null, sourceUrl: S16, verifiedOn: V },
];
