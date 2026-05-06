import { readTheme } from "@/lib/theme-store";
import { DEFAULT_THEME } from "@/config/theme";
import { StudioClient } from "./StudioClient";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
  const theme = await readTheme();
  return <StudioClient initial={theme} defaults={DEFAULT_THEME} />;
}
