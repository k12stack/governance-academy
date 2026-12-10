import type { DemoDataset, District, Trustee } from "./types";
import type { Persona } from "./personas";

/**
 * What each persona may see, following the role matrix in docs/02-architecture.md.
 * The demo has no sign-in; this is the scoping a real build would enforce on the server.
 */
export type Scope = {
  /** The trustee whose own record this persona is, if any. */
  selfTrusteeId: string | null;
  /** Boards this persona may view. */
  districts: District[];
  /** Trustees whose record this persona may open. */
  trusteeIds: Set<string>;
  canEnterCredit: boolean;
  canSeeAnnouncement: boolean;
  /** Why the board pages are or aren't available, in plain words. */
  boardNote: string;
};

/** Region a consultant is assigned to in the demo (fictional). */
export const CONSULTANT_REGION = "A";

export function scopeFor(persona: Persona, ds: DemoDataset): Scope {
  const trusteesIn = (ids: string[]) => ds.trustees.filter((t) => ids.includes(t.districtId)).map((t) => t.id);
  const districtsBy = (pred: (d: District) => boolean) => ds.districts.filter(pred);

  if (persona.binding === "trustee") {
    const self = ds.trustees.find((t) => t.id === persona.subjectId) as Trustee;
    const isPresident = self.office === "president";
    const districts = isPresident ? districtsBy((d) => d.id === self.districtId) : [];
    return {
      selfTrusteeId: self.id,
      districts,
      trusteeIds: new Set(isPresident ? trusteesIn([self.districtId]) : [self.id]),
      canEnterCredit: false,
      canSeeAnnouncement: isPresident,
      boardNote: isPresident
        ? "As board president you can read your board's status and the announcement report."
        : "Trustees see their own record. The board view is for the board president, the district recordkeeper and BDS staff.",
    };
  }
  if (persona.binding === "district") {
    const districts = districtsBy((d) => d.id === persona.subjectId);
    return {
      selfTrusteeId: null,
      districts,
      trusteeIds: new Set(trusteesIn(districts.map((d) => d.id))),
      canEnterCredit: true,
      canSeeAnnouncement: true,
      boardNote: "As recordkeeper you keep the official record for your board.",
    };
  }
  if (persona.id === "consultant") {
    const districts = districtsBy((d) => d.region === CONSULTANT_REGION);
    return {
      selfTrusteeId: null,
      districts,
      trusteeIds: new Set(trusteesIn(districts.map((d) => d.id))),
      canEnterCredit: false,
      canSeeAnnouncement: false,
      boardNote: `You see the boards assigned to you (Region ${CONSULTANT_REGION}, fictional).`,
    };
  }
  if (persona.id === "director") {
    return {
      selfTrusteeId: null,
      districts: ds.districts,
      trusteeIds: new Set(ds.trustees.map((t) => t.id)),
      canEnterCredit: false,
      canSeeAnnouncement: true,
      boardNote: "As director you can see every board in the demo.",
    };
  }
  return {
    selfTrusteeId: null,
    districts: [],
    trusteeIds: new Set(),
    canEnterCredit: false,
    canSeeAnnouncement: false,
    boardNote: "Instructional designers work on courses, not trustee records. Switch persona to see the record.",
  };
}
