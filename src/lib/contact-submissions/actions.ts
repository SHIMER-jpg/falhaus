"use server";

import {
  adminInsertContactSubmission,
  adminSetContactSubmissionContacted,
  isContactUse,
} from "./admin";
import { requireAdmin } from "@/lib/auth/guard";
import { revalidatePath } from "next/cache";

export type SubmitContactState =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "error"; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitContactAction(
  _prev: SubmitContactState,
  formData: FormData,
): Promise<SubmitContactState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const useRaw = String(formData.get("use_case") ?? "").trim().toLowerCase();

  if (!name || !email || !phone || !useRaw) {
    return { status: "error", message: "Completá todos los campos." };
  }
  if (!EMAIL_RE.test(email)) {
    return { status: "error", message: "Ingresá un mail válido." };
  }
  if (!isContactUse(useRaw)) {
    return { status: "error", message: "Elegí un uso válido." };
  }

  try {
    await adminInsertContactSubmission({
      name,
      email,
      phone,
      use_case: useRaw,
    });
  } catch (err) {
    console.error("submitContactAction failed", err);
    return { status: "error", message: "No pudimos registrar tu mensaje. Probá de nuevo." };
  }

  return { status: "ok" };
}

export async function setContactedAction(id: string, contacted: boolean) {
  await requireAdmin();
  await adminSetContactSubmissionContacted(id, contacted);
  revalidatePath("/admin/contactos");
}
