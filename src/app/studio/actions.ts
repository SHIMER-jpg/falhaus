"use server";

import { revalidatePath } from "next/cache";
import { writeTheme } from "@/lib/theme-store";
import type { ThemeConfig } from "@/config/theme";

export async function saveTheme(theme: ThemeConfig): Promise<void> {
  await writeTheme(theme);
  revalidatePath("/", "layout");
}
