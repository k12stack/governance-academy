export type RegionCode = "A" | "B" | "C" | "D";

export type District = {
  id: string;
  name: string;
  region: RegionCode;
  boardSize: number;
};

export type BoardOffice = "president" | "vice_president" | "secretary" | "member";

export type Trustee = {
  id: string;
  districtId: string;
  firstName: string;
  lastName: string;
  office: BoardOffice;
  /** Days from the demo date to the trustee's first day in office (negative = past). */
  startOffsetDays: number;
};

export type SourceSystem =
  | "academy_lms"
  | "tasb_event"
  | "non_tasb_provider"
  | "esc"
  | "district"
  | "tea_learn"
  | "legacy_import";

export type LearningRecord = {
  id: string;
  trusteeId: string;
  verb: "completed" | "attended" | "passed";
  objectType: "course" | "session" | "external_training";
  objectTitle: string;
  creditCategory: string;
  hours: number;
  completedOffsetDays: number;
  sourceSystem: SourceSystem;
  providerId: string | null;
  enteredBy: "system" | "trustee" | "recordkeeper";
};

export type ProviderKind = "registered" | "authorized" | "esc" | "district" | "tea";

export type Provider = {
  id: string;
  name: string;
  kind: ProviderKind;
  registrationNumber: string | null;
};

export type StaffRole = "consultant" | "instructional_designer" | "director" | "coordinator";

export type Staff = {
  id: string;
  firstName: string;
  lastName: string;
  role: StaffRole;
  title: string;
};

export type DemoDataset = {
  districts: District[];
  trustees: Trustee[];
  records: LearningRecord[];
  providers: Provider[];
  staff: Staff[];
};
