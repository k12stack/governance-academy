/**
 * The demo catalog: 40 invented course titles, 6 of them fully playable. No real course titles or
 * content are used (rule R4). Lesson text is written for the demo and makes no legal claims beyond
 * the sourced requirement table.
 */
export type Program = "olc" | "tti" | "boi" | "ltasb";
export type Audience = "new" | "experienced" | "officer" | "all";
export type Format = "online" | "instructor_led" | "blended";

export const PROGRAM_LABEL: Record<Program, string> = {
  olc: "Online Learning Center",
  tti: "Texas Trustee Institute",
  boi: "Board Officer Institute",
  ltasb: "Leadership TASB",
};
export const AUDIENCE_LABEL: Record<Audience, string> = {
  new: "New trustees",
  experienced: "Experienced trustees",
  officer: "Board officers",
  all: "All trustees",
};
export const FORMAT_LABEL: Record<Format, string> = {
  online: "Online, on demand",
  instructor_led: "Instructor-led",
  blended: "Blended",
};

/** A demo competency framework, invented for this build. */
export const COMPETENCIES = {
  vision: "Vision and goals",
  accountability: "Accountability and oversight",
  policy: "Policy",
  relations: "Board and superintendent relations",
  community: "Community engagement",
  ethics: "Ethics and the law",
} as const;
export type Competency = keyof typeof COMPETENCIES;

export type Question = { prompt: string; choices: string[]; answer: number };

export type Lesson =
  | { kind: "video"; title: string; minutes: number; transcript: string[] }
  | { kind: "document"; title: string; minutes: number; paragraphs: string[] }
  | { kind: "check"; title: string; minutes: number; questions: Question[]; passMark: number };

export type Course = {
  id: string;
  title: string;
  summary: string;
  creditCategory: string;
  hours: number;
  program: Program;
  audience: Audience;
  format: Format;
  objectives: string[];
  prerequisites: string[];
  competencies: Competency[];
  version: number;
  lessons?: Lesson[];
};

const PLAYABLE: Course[] = [
  {
    id: "c-ai",
    title: "AI and the Board's Oversight Role",
    summary: "What a board asks, and what it leaves to staff, when a district starts using artificial intelligence.",
    creditCategory: "artificial_intelligence",
    hours: 1,
    program: "olc",
    audience: "all",
    format: "online",
    objectives: [
      "Tell apart the board's oversight questions from staff decisions about AI tools.",
      "Name three questions to ask before the district adopts an AI tool.",
      "Describe how a board monitors AI use once it is in place.",
    ],
    prerequisites: [],
    competencies: ["accountability", "policy"],
    version: 2,
    lessons: [
      {
        kind: "video",
        title: "Why AI is a board question",
        minutes: 15,
        transcript: [
          "Welcome. This short course looks at artificial intelligence from the board's seat.",
          "The board doesn't pick software. It sets direction, adopts policy and asks how well things are working.",
          "With AI, that means three questions: what problem it solves, how student data is protected, and how the district will know if it works.",
          "In the next lesson you'll read a short guide, then answer four questions to finish.",
        ],
      },
      {
        kind: "document",
        title: "Three questions before adoption, one practice after",
        minutes: 30,
        paragraphs: [
          "Boards govern; staff manage. When a district proposes an AI tool, the board's role is to make sure the proposal answers the questions that belong to governance.",
          "First, purpose: which district goal does the tool serve, and how will progress be measured?",
          "Second, data: what student and staff information the tool uses, where it is stored, and who can see it.",
          "Third, people: how staff will be trained, and how families will be told.",
          "After adoption, the practice is regular monitoring. Ask for a short report on use and results at an agreed interval, and revisit the decision if the results don't follow.",
        ],
      },
      {
        kind: "check",
        title: "Knowledge check",
        minutes: 15,
        passMark: 3,
        questions: [
          {
            prompt: "In this course, which of these is the board's role with an AI tool?",
            choices: ["Choosing the vendor", "Setting direction and asking how well it works", "Configuring the software"],
            answer: 1,
          },
          {
            prompt: "Which question belongs to the 'data' check?",
            choices: ["Where student information is stored and who can see it", "Which color the app uses", "How long the contract runs"],
            answer: 0,
          },
          {
            prompt: "What does the course suggest after adoption?",
            choices: ["Nothing further", "A report on use and results at an agreed interval", "A new vote every month"],
            answer: 1,
          },
          {
            prompt: "Which goal question comes first in the guide?",
            choices: ["Which district goal the tool serves", "Which staff member owns it", "How many staff will use it"],
            answer: 0,
          },
        ],
      },
    ],
  },
  {
    id: "c-outcomes",
    title: "Reading the Data: Student Outcomes for Boards",
    summary: "How a board reads outcome data, sets goals with the superintendent and checks progress during the year.",
    creditCategory: "student_outcomes",
    hours: 3,
    program: "olc",
    audience: "all",
    format: "online",
    objectives: [
      "Read a goal progress report and say what it shows.",
      "Describe how a board and superintendent set measurable goals together.",
      "Plan when in the year the board reviews progress.",
    ],
    prerequisites: [],
    competencies: ["vision", "accountability"],
    version: 1,
    lessons: [
      {
        kind: "video",
        title: "Goals the board can see",
        minutes: 30,
        transcript: [
          "Every board says it puts students first. This course is about making that visible.",
          "A good goal names who, what and by when, and the board agrees on how it will see progress.",
          "We'll look at a sample progress report from a fictional district, then you'll check your understanding.",
        ],
      },
      {
        kind: "document",
        title: "A sample progress report, read together",
        minutes: 90,
        paragraphs: [
          "The fictional Caprock Mesa ISD set one reading goal and one attendance goal. Each has a starting point, a target and three checkpoints in the year.",
          "At the first checkpoint, reading is on pace and attendance is behind. The board's question isn't 'why' in the meeting; it's 'what does the superintendent propose, and when will we see the next result?'",
          "Boards that set the review dates in advance spend less time debating the agenda and more time on results.",
        ],
      },
      {
        kind: "check",
        title: "Knowledge check",
        minutes: 60,
        passMark: 2,
        questions: [
          { prompt: "A good goal names...", choices: ["Who, what and by when", "Only the program name", "The budget line"], answer: 0 },
          {
            prompt: "When attendance is behind at a checkpoint, the course suggests the board asks...",
            choices: ["Who is to blame", "What the superintendent proposes and when the next result comes", "To drop the goal"],
            answer: 1,
          },
          { prompt: "Setting review dates in advance helps the board...", choices: ["Spend more time on results", "Skip meetings", "Avoid goals"], answer: 0 },
        ],
      },
    ],
  },
  {
    id: "c-budget",
    title: "Governance Deep Dive: The Budget Calendar",
    summary: "Where the board's decisions fall in the budget year, and what to ask at each step.",
    creditCategory: "additional_ce",
    hours: 2,
    program: "olc",
    audience: "experienced",
    format: "online",
    objectives: ["Lay out the board's decision points in a budget year.", "Match each decision point to a question the board asks."],
    prerequisites: [],
    competencies: ["accountability", "vision"],
    version: 1,
    lessons: [
      {
        kind: "video",
        title: "The budget year at a glance",
        minutes: 20,
        transcript: ["The budget is the district's plan in numbers.", "This lesson walks the year from goals to adoption to review."],
      },
      {
        kind: "document",
        title: "Questions for each step",
        minutes: 70,
        paragraphs: [
          "Early in the year: which goals should the budget serve first?",
          "Before adoption: what changed from last year, and why?",
          "During the year: are we spending to plan, and what will we do if not?",
        ],
      },
      {
        kind: "check",
        title: "Knowledge check",
        minutes: 30,
        passMark: 2,
        questions: [
          { prompt: "The course calls the budget...", choices: ["The district's plan in numbers", "A staff-only document", "A one-time vote"], answer: 0 },
          { prompt: "Before adoption, the board asks...", choices: ["What changed from last year, and why", "Nothing", "Who wrote it"], answer: 0 },
          { prompt: "During the year, the board asks...", choices: ["Whether spending follows the plan", "For a new budget", "To skip review"], answer: 0 },
        ],
      },
    ],
  },
  {
    id: "c-policy",
    title: "Governance Deep Dive: Policy Review",
    summary: "How a board keeps its local policies current without rewriting them every month.",
    creditCategory: "additional_ce",
    hours: 1,
    program: "olc",
    audience: "experienced",
    format: "online",
    objectives: ["Explain the purpose of a review cycle.", "Name who drafts and who adopts a policy change."],
    prerequisites: [],
    competencies: ["policy"],
    version: 1,
    lessons: [
      { kind: "video", title: "Why review on a cycle", minutes: 10, transcript: ["Policies age. A cycle keeps them current without constant rewrites."] },
      {
        kind: "document",
        title: "Drafting and adopting",
        minutes: 35,
        paragraphs: ["Staff draft and recommend; the board discusses and adopts.", "A simple calendar lets every policy come up for review over a set period."],
      },
      {
        kind: "check",
        title: "Knowledge check",
        minutes: 15,
        passMark: 2,
        questions: [
          { prompt: "In this course, who adopts a policy change?", choices: ["The board", "One trustee", "A vendor"], answer: 0 },
          { prompt: "A review cycle helps a board...", choices: ["Keep policies current", "Avoid policies", "Hide changes"], answer: 0 },
        ],
      },
    ],
  },
  {
    id: "c-president",
    title: "Presiding with Purpose",
    summary: "Running a meeting that stays on the agenda and keeps every voice heard.",
    creditCategory: "president_leadership",
    hours: 1,
    program: "boi",
    audience: "officer",
    format: "online",
    objectives: ["Plan an agenda with the superintendent.", "Use three moves that keep discussion on track."],
    prerequisites: ["c-policy"],
    competencies: ["relations", "community"],
    version: 1,
    lessons: [
      { kind: "video", title: "The president's job in the room", minutes: 10, transcript: ["The presiding officer keeps the meeting fair, focused and on time."] },
      {
        kind: "document",
        title: "Three moves",
        minutes: 35,
        paragraphs: ["Restate the question before the board.", "Invite each trustee in turn on big decisions.", "Name the next step before moving on."],
      },
      {
        kind: "check",
        title: "Knowledge check",
        minutes: 15,
        passMark: 2,
        questions: [
          { prompt: "Which is one of the three moves?", choices: ["Restate the question before the board", "Skip public comment", "Vote first, discuss later"], answer: 0 },
          { prompt: "The president plans the agenda with...", choices: ["The superintendent", "A vendor", "Nobody"], answer: 0 },
        ],
      },
    ],
  },
  {
    id: "c-community",
    title: "Listening to Your Community",
    summary: "Ways a board hears from families and staff between elections.",
    creditCategory: "additional_ce",
    hours: 1,
    program: "olc",
    audience: "new",
    format: "online",
    objectives: ["Name two ways to hear from the community.", "Describe how the board reports back what it heard."],
    prerequisites: [],
    competencies: ["community"],
    version: 1,
    lessons: [
      { kind: "video", title: "Listening as governance", minutes: 10, transcript: ["Boards represent their community. Listening well is part of the job."] },
      {
        kind: "document",
        title: "Hear, then report back",
        minutes: 35,
        paragraphs: ["Use more than one channel: meetings, surveys, visits.", "Close the loop by telling the community what you heard and what changed."],
      },
      {
        kind: "check",
        title: "Knowledge check",
        minutes: 15,
        passMark: 2,
        questions: [
          { prompt: "Closing the loop means...", choices: ["Telling the community what you heard and what changed", "Ending public comment", "Closing schools"], answer: 0 },
          { prompt: "The course suggests using...", choices: ["More than one channel", "Only email", "No channels"], answer: 0 },
        ],
      },
    ],
  },
];

/** Card-only items: invented titles across programs and audiences. */
const CARDS: Array<[string, string, number, Program, Audience, Format, Competency]> = [
  ["Your First 90 Days on the Board", "additional_ce", 1, "tti", "new", "online", "ethics"],
  ["The Board's Five Core Roles", "additional_ce", 2, "tti", "new", "blended", "vision"],
  ["Superintendent Evaluation Basics", "additional_ce", 2, "olc", "experienced", "online", "relations"],
  ["Setting Goals that Students Feel", "student_outcomes", 3, "olc", "all", "instructor_led", "vision"],
  ["Budget Questions for New Trustees", "additional_ce", 1, "tti", "new", "online", "accountability"],
  ["Facilities Planning for Boards", "additional_ce", 2, "olc", "experienced", "online", "vision"],
  ["Bond Elections: The Board's Part", "additional_ce", 1, "olc", "experienced", "online", "community"],
  ["Board Self-Assessment Workshop", "additional_ce", 3, "olc", "all", "instructor_led", "accountability"],
  ["Operating Procedures that Work", "additional_ce", 1, "olc", "all", "online", "policy"],
  ["Team of Eight: Board and Superintendent", "team_building", 3, "olc", "all", "instructor_led", "relations"],
  ["Handling Public Comment", "additional_ce", 1, "boi", "officer", "online", "community"],
  ["Vice President and Secretary Essentials", "additional_ce", 1, "boi", "officer", "online", "relations"],
  ["Coaching Conversations for Officers", "additional_ce", 2, "boi", "officer", "blended", "relations"],
  ["Leading Through a Crisis", "additional_ce", 2, "ltasb", "officer", "instructor_led", "community"],
  ["Advocacy Beyond Your Board", "additional_ce", 3, "ltasb", "experienced", "blended", "community"],
  ["Systems Thinking for Trustees", "additional_ce", 3, "ltasb", "experienced", "instructor_led", "vision"],
  ["Equity of Access in Practice", "additional_ce", 2, "olc", "all", "online", "vision"],
  ["Reading an Audit Report", "additional_ce", 1, "olc", "experienced", "online", "accountability"],
  ["Data Privacy for Board Members", "additional_ce", 1, "olc", "all", "online", "ethics"],
  ["Social Media and the Trustee", "additional_ce", 1, "olc", "all", "online", "ethics"],
  ["Planning a Board Retreat", "additional_ce", 1, "boi", "officer", "online", "relations"],
  ["Transition Workshop for New Boards", "additional_ce", 3, "olc", "all", "instructor_led", "relations"],
  ["School Safety Conversations", "additional_ce", 1, "olc", "all", "online", "accountability"],
  ["Communicating Hard Decisions", "additional_ce", 1, "olc", "experienced", "online", "community"],
  ["Charter and Choice: A Board Primer", "additional_ce", 1, "olc", "experienced", "online", "policy"],
  ["Monitoring Strategic Plans", "student_outcomes", 3, "olc", "experienced", "blended", "accountability"],
  ["Early Literacy and the Board", "additional_ce", 1, "olc", "all", "online", "vision"],
  ["Career and Technical Pathways", "additional_ce", 1, "olc", "all", "online", "vision"],
  ["Special Education Oversight Questions", "additional_ce", 1, "olc", "all", "online", "accountability"],
  ["Ethics in Everyday Board Service", "additional_ce", 1, "tti", "new", "online", "ethics"],
  ["Mentoring a New Trustee", "additional_ce", 1, "ltasb", "experienced", "online", "relations"],
  ["Facilitating Community Forums", "additional_ce", 2, "ltasb", "officer", "instructor_led", "community"],
  ["Post-Session Briefing for Boards", "legislative_update", 2, "olc", "all", "instructor_led", "policy"],
  ["Cyber Awareness for Elected Officials", "cybersecurity", 1, "olc", "all", "online", "ethics"],
];

const slug = (s: string) => `c-${s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;

export const CATALOG: Course[] = [
  ...PLAYABLE,
  ...CARDS.map(([title, creditCategory, hours, program, audience, format, competency]) => ({
    id: slug(title),
    title,
    summary: "Catalog card in this demo. Six courses are fully playable.",
    creditCategory,
    hours,
    program,
    audience,
    format,
    objectives: [],
    prerequisites: [],
    competencies: [competency],
    version: 1,
  })),
];

export const courseById = (id: string) => CATALOG.find((c) => c.id === id);
export const isPlayable = (c: Course): c is Course & { lessons: Lesson[] } => Array.isArray(c.lessons);
