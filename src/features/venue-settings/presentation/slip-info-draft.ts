import type { SlipArea, SlipDetails, SlipInfo } from "@/core/domain/entities/SlipInfo";

export const SLIP_AREAS: SlipArea[] = ["BAR", "KTV", "SPA"];

export type DetailsDraft = Record<keyof SlipDetails, string>;
export type LogoChoice = "MAIN" | "OWN" | "NONE";

export interface AreaDraft extends DetailsDraft {
  on: boolean;
  logo: LogoChoice;
}

export interface SlipInfoDraft {
  main: DetailsDraft;
  areas: Record<SlipArea, AreaDraft>;
}

const detailsDraft = (details: SlipDetails | null): DetailsDraft => ({
  name: details?.name ?? "",
  logoUrl: details?.logoUrl ?? "",
  address: details?.address ?? "",
  phone: details?.phone ?? "",
  email: details?.email ?? "",
});

export function slipInfoDraft(saved: SlipInfo): SlipInfoDraft {
  const area = (key: SlipArea): AreaDraft => {
    const details = saved.areas[key];
    return {
      ...detailsDraft(details),
      on: details !== null,
      logo: details?.noLogo ? "NONE" : details?.logoUrl ? "OWN" : "MAIN",
    };
  };
  return { main: detailsDraft(saved.main), areas: { BAR: area("BAR"), KTV: area("KTV"), SPA: area("SPA") } };
}

const details = (draft: DetailsDraft): SlipDetails => ({
  name: draft.name.trim() || null,
  logoUrl: draft.logoUrl.trim() || null,
  address: draft.address.trim() || null,
  phone: draft.phone.trim() || null,
  email: draft.email.trim() || null,
});

export function slipInfoPayload(draft: SlipInfoDraft): SlipInfo {
  const area = (key: SlipArea) => {
    const from = draft.areas[key];
    if (!from.on) return null;
    const own = { ...details(from), logoUrl: from.logo === "OWN" ? from.logoUrl.trim() || null : null };
    const noLogo = from.logo === "NONE";
    return noLogo || Object.values(own).some(Boolean) ? { ...own, noLogo } : null;
  };
  return { main: details(draft.main), areas: { BAR: area("BAR"), KTV: area("KTV"), SPA: area("SPA") } };
}

/** What a slip from this area prints, blanks filled from the main details. */
export function printedDetails(draft: SlipInfoDraft, key: SlipArea): SlipDetails {
  const { main, areas } = slipInfoPayload(draft);
  const own = areas[key];
  return {
    name: own?.name ?? main.name,
    logoUrl: own?.noLogo ? null : (own?.logoUrl ?? main.logoUrl),
    address: own?.address ?? main.address,
    phone: own?.phone ?? main.phone,
    email: own?.email ?? main.email,
  };
}
