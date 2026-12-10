/**
 * Deterministic synthetic dataset. Every person, district, provider and record is fictional.
 * District names were each searched on 2026-12-10 to confirm no Texas district uses them.
 * Dates are offsets in days from the demo date so the demo never goes stale.
 */
import type {
  BoardOffice,
  DemoDataset,
  District,
  LearningRecord,
  Provider,
  RegionCode,
  SourceSystem,
  Staff,
  Trustee,
} from "../types";

export const DISTRICT_NAMES: Array<[string, RegionCode]> = [
  ["Caprock Mesa ISD", "A"],
  ["Pecan Hollow ISD", "A"],
  ["Sabine Crossing ISD", "A"],
  ["Llano Ridge ISD", "B"],
  ["Agave Flats ISD", "B"],
  ["Nueces Bluff ISD", "B"],
  ["Blanco Springs ISD", "C"],
  ["Live Oak Prairie ISD", "C"],
  ["Palo Duro Plains ISD", "C"],
  ["Cypress Ferry ISD", "D"],
  ["Mesquite Draw ISD", "D"],
  ["Bluestem Crossing ISD", "D"],
];

const FIRST = ["Ana", "Marcus", "Priya", "Dale", "Rosa", "Kenji", "Leah", "Tomás", "Grace", "Wendell", "Imani", "Curtis", "Lupe", "Hannah", "Darnell", "Mei", "Silas", "Yolanda", "Brett", "Nadia", "Elias", "Corinne", "Rafael", "June"];
const LAST = ["Alvarado", "Brennan", "Castellano", "Dunleavy", "Easterly", "Fairbanks", "Galindo", "Hollister", "Ibarra", "Jessup", "Kowalczyk", "Lindqvist", "Mabry", "Nakamura", "Okafor", "Pruett", "Quintanilla", "Rasmussen", "Sowell", "Thibodeaux", "Underhill", "Villarreal", "Whitacre", "Yancey"];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

export const PROVIDERS: Provider[] = [
  { id: "p-academy", name: "Governance Academy course team (demo)", kind: "registered", registrationNumber: "DEMO-R-1001" },
  { id: "p-auth-1", name: "Dr. Celeste Whitford (fictional)", kind: "authorized", registrationNumber: "DEMO-A-2041" },
  { id: "p-reg-1", name: "Harlan Bexley (fictional)", kind: "registered", registrationNumber: "DEMO-R-1187" },
  { id: "p-esc-a", name: "Region A education service center (fictional)", kind: "esc", registrationNumber: null },
  { id: "p-esc-b", name: "Region B education service center (fictional)", kind: "esc", registrationNumber: null },
  { id: "p-district", name: "Local district (self-delivered)", kind: "district", registrationNumber: null },
  { id: "p-tea", name: "TEA Learn", kind: "tea", registrationNumber: null },
];

export const STAFF: Staff[] = [
  { id: "s-01", firstName: "Evelyn", lastName: "Marchetti", role: "director", title: "Division Director" },
  { id: "s-02", firstName: "Jonah", lastName: "Arceneaux", role: "consultant", title: "Senior Consultant" },
  { id: "s-03", firstName: "Lorena", lastName: "Batiste", role: "consultant", title: "Consultant" },
  { id: "s-04", firstName: "Wade", lastName: "Kitteridge", role: "consultant", title: "Consultant" },
  { id: "s-05", firstName: "Simone", lastName: "Achterberg", role: "instructional_designer", title: "Instructional Designer" },
  { id: "s-06", firstName: "Theo", lastName: "Ravensworth", role: "consultant", title: "Consultant" },
  { id: "s-07", firstName: "Maribel", lastName: "Oyelaran", role: "coordinator", title: "Online Learning Coordinator" },
  { id: "s-08", firstName: "Grant", lastName: "Delacroix", role: "coordinator", title: "Program Coordinator" },
];

type Scenario = "complete" | "on_track" | "due_soon" | "deficient_one" | "new";

/** Which trustees play which part in the demo. Everyone else is "on_track". */
const SCENARIOS: Record<string, Scenario> = {
  "t-d01-6": "new", // persona: new trustee
  "t-d01-1": "deficient_one", // persona: board president who is behind
  "t-d03-4": "deficient_one", // persona: experienced trustee
  "t-d05-2": "due_soon",
  "t-d07-5": "due_soon",
  "t-d09-3": "due_soon",
  "t-d11-7": "due_soon",
};
/** Board d02 is fully complete. */
const COMPLETE_DISTRICT = "d02";

const OFFICES: BoardOffice[] = ["president", "vice_president", "secretary", "member", "member", "member", "member"];

export function sourceFor(category: string): { source: SourceSystem; provider: string } {
  switch (category) {
    case "local_orientation":
      return { source: "district", provider: "p-district" };
    case "tec_orientation":
    case "legislative_update":
      return { source: "esc", provider: "p-esc-a" };
    case "school_safety":
    case "parental_rights":
      return { source: "tea_learn", provider: "p-tea" };
    case "student_outcomes":
    case "team_building":
      return { source: "tasb_event", provider: "p-auth-1" };
    case "cybersecurity":
      return { source: "non_tasb_provider", provider: "p-reg-1" };
    default:
      return { source: "academy_lms", provider: "p-academy" };
  }
}

export const TITLES: Record<string, string> = {
  oma: "Open Meetings in Practice",
  pia: "Public Information Essentials",
  local_orientation: "Local District Orientation",
  tec_orientation: "Texas Education Code Orientation",
  student_outcomes: "Reading the Data: Student Outcomes for Boards",
  child_abuse: "Protecting Students: Prevention and Reporting",
  school_safety: "School Safety for Trustees",
  parental_rights: "Parental Rights for Board Members",
  cybersecurity: "Cyber Hygiene for Elected Officials",
  artificial_intelligence: "AI and the Board's Oversight Role",
  team_building: "Board and Superintendent Team Session",
  additional_ce: "Governance Deep Dive",
  president_leadership: "Presiding with Purpose",
  legislative_update: "Post-Session Legislative Update",
};

export function generateDataset(seed = 20261210): DemoDataset {
  const rand = mulberry32(seed);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];

  const districts: District[] = DISTRICT_NAMES.map(([name, region], i) => ({
    id: `d${pad(i + 1)}`,
    name,
    region,
    boardSize: 7,
  }));

  const trustees: Trustee[] = [];
  const records: LearningRecord[] = [];
  let recordSeq = 0;

  const add = (trusteeId: string, category: string, hours: number, offset: number, enteredBy: LearningRecord["enteredBy"] = "system") => {
    const { source, provider } = sourceFor(category);
    records.push({
      id: `r-${String(++recordSeq).padStart(5, "0")}`,
      trusteeId,
      verb: source === "tasb_event" || source === "district" ? "attended" : "completed",
      objectType: source === "academy_lms" ? "course" : source === "tasb_event" ? "session" : "external_training",
      objectTitle: TITLES[category] ?? "Governance course",
      creditCategory: category,
      hours,
      completedOffsetDays: offset,
      sourceSystem: source,
      providerId: provider,
      enteredBy: source === "non_tasb_provider" || source === "tea_learn" || source === "district" ? "recordkeeper" : enteredBy,
    });
  };

  for (const d of districts) {
    for (let seat = 1; seat <= 7; seat++) {
      const id = `t-${d.id}-${seat}`;
      const roll = rand();
      const forcedExperienced = SCENARIOS[id] !== undefined && SCENARIOS[id] !== "new";
      // Seat 6 is always first-year; about 20% first-year overall.
      const firstYear = !forcedExperienced && (seat === 6 || roll < 0.12);
      // Due-soon trustees reach their anniversary about 20 days from the demo date.
      const startOffsetDays =
        id === "t-d01-6"
          ? -60
          : firstYear
            ? -Math.floor(30 + rand() * 250)
            : SCENARIOS[id] === "due_soon"
              ? -(345 + 365 * (1 + Math.floor(rand() * 5)))
              : -Math.floor(400 + rand() * 2200);
      trustees.push({
        id,
        districtId: d.id,
        firstName: pick(FIRST),
        lastName: pick(LAST),
        office: OFFICES[seat - 1],
        startOffsetDays,
      });

      const scenario: Scenario =
        d.id === COMPLETE_DISTRICT ? "complete" : SCENARIOS[id] ?? (startOffsetDays > -365 ? "new" : "on_track");
      const isNew = startOffsetDays > -365;
      const since = Math.abs(startOffsetDays);

      if (isNew) {
        // First-year trustees: early items done as time allows.
        if (since > 30) add(id, "oma", 1.5, startOffsetDays + 20);
        if (since > 45) add(id, "pia", 1, startOffsetDays + 35);
        if (since > 70 || scenario === "complete") add(id, "local_orientation", 3, startOffsetDays + 50);
        if (since > 100 || scenario === "complete") add(id, "tec_orientation", 3, startOffsetDays + 80);
        if (since > 110) {
          add(id, "student_outcomes", 3, startOffsetDays + 95);
          add(id, "child_abuse", 1, startOffsetDays + 98);
          add(id, "school_safety", 2, startOffsetDays + 100);
          add(id, "parental_rights", 5, startOffsetDays + 105);
        }
        const ceHours = Math.min(10, Math.floor(since / 30) * 1.5);
        if (ceHours > 0) add(id, "additional_ce", ceHours, startOffsetDays + Math.min(since - 5, 60));
        if (since > 200) {
          add(id, "team_building", 3, startOffsetDays + 150);
          add(id, "cybersecurity", 1, startOffsetDays + 160);
          add(id, "artificial_intelligence", 1, startOffsetDays + 170);
        }
        continue;
      }

      // Experienced trustees: last completions placed relative to today.
      const recent = (maxAgo: number) => -Math.floor(20 + rand() * maxAgo);
      // Due-soon trustees did their annual team session last year, before the current year began.
      const annualOffset = scenario === "due_soon" ? -Math.floor(355 + rand() * 10) : recent(250);
      add(id, "team_building", 3, annualOffset);
      add(id, "additional_ce", 5 + Math.round(rand() * 4), recent(250));
      add(id, "parental_rights", 3, recent(150));
      add(id, "artificial_intelligence", 1, recent(80));
      if (scenario !== "deficient_one") add(id, "cybersecurity", 1, recent(80));
      add(id, "student_outcomes", 3, recent(600));
      add(id, "child_abuse", 1, recent(600));
      add(id, "school_safety", 2, recent(600));
      add(id, "legislative_update", 1.5, -Math.floor(200 + rand() * 150));
      if (seat === 1) add(id, "president_leadership", 1.5, recent(200));
    }
  }

  return { districts, trustees, records, providers: PROVIDERS, staff: STAFF };
}
