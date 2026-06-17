import "server-only";
import { adminGetFhsConfig } from "./admin";
import { CONTACT_EMAIL } from "@/config/site";

/**
 * The subset of fhs_config that is safe to surface on public pages, plus the
 * derived phone formats. Read server-side only — never pass the full config
 * object to the client.
 */
export type PublicSiteConfig = {
  /** Reference price shown as «desde USD …/m²». */
  usdPerM2: number;
  /** Human-readable phone, e.g. "+54 9 11 2345-0507". */
  phoneDisplay: string;
  /** Digits-only form for wa.me / tel: links, e.g. "5491123450507". */
  phoneWa: string;
  email: string;
};

// Fallbacks used only until migration 0006 adds the columns to the DB. Once
// applied, the row's values always win.
const DEFAULT_USD_PER_M2 = 710;
const DEFAULT_CELLPHONE = "+54 9 11 2345-0507";

export async function getPublicSiteConfig(): Promise<PublicSiteConfig> {
  const config = await adminGetFhsConfig();
  const cellphone = config.cellphone || DEFAULT_CELLPHONE;
  return {
    usdPerM2: config.usd_per_m2 ?? DEFAULT_USD_PER_M2,
    phoneDisplay: cellphone,
    phoneWa: cellphone.replace(/\D/g, ""),
    email: CONTACT_EMAIL,
  };
}
