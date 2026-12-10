export type PersonaId =
  | "new-trustee"
  | "experienced-trustee"
  | "board-president"
  | "recordkeeper"
  | "consultant"
  | "designer"
  | "director";

export type Persona = {
  id: PersonaId;
  label: string;
  description: string;
  /** Which kind of record the persona is bound to in the synthetic data. */
  binding: "trustee" | "district" | "staff";
  /** Stable id in the synthetic dataset. */
  subjectId: string;
};

// Subject ids are fixed so the demo script can rely on them. See src/lib/seed/generate.ts.
export const PERSONAS: Persona[] = [
  {
    id: "new-trustee",
    label: "New trustee",
    description: "Elected two months ago; 90- and 120-day deadlines ahead.",
    binding: "trustee",
    subjectId: "t-d01-6",
  },
  {
    id: "experienced-trustee",
    label: "Experienced trustee",
    description: "Third year on the board; behind on one requirement.",
    binding: "trustee",
    subjectId: "t-d03-4",
  },
  {
    id: "board-president",
    label: "Board president",
    description: "Leads a board with a pre-election announcement coming up.",
    binding: "trustee",
    subjectId: "t-d01-1",
  },
  {
    id: "recordkeeper",
    label: "District recordkeeper",
    description: "Keeps the district's official training record.",
    binding: "district",
    subjectId: "d01",
  },
  {
    id: "consultant",
    label: "BDS consultant",
    description: "Delivers cohorts, coaching and in-district sessions.",
    binding: "staff",
    subjectId: "s-02",
  },
  {
    id: "designer",
    label: "Instructional designer",
    description: "Builds and updates courses when requirements change.",
    binding: "staff",
    subjectId: "s-05",
  },
  {
    id: "director",
    label: "BDS director",
    description: "Runs the division: programs, targets, budget and people.",
    binding: "staff",
    subjectId: "s-01",
  },
];

export const DEFAULT_PERSONA: PersonaId = "new-trustee";
export const PERSONA_COOKIE = "ga_persona";

export function getPersona(id: string | undefined): Persona {
  return PERSONAS.find((p) => p.id === id) ?? PERSONAS.find((p) => p.id === DEFAULT_PERSONA)!;
}

/** A persona label for use mid-sentence: "Instructional designer" becomes "instructional designer", "BDS director" stays. */
export const inSentence = (label: string) => (/^[A-Z]{2}/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1));
