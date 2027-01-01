export type SlipArea = "BAR" | "KTV" | "SPA";

export interface SlipDetails {
  name: string | null;
  logoUrl: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
}

export interface SlipAreaDetails extends SlipDetails {
  noLogo: boolean;
}

/** What slips are headed with. A null area prints the main details. */
export interface SlipInfo {
  main: SlipDetails;
  areas: Record<SlipArea, SlipAreaDetails | null>;
}
