export const CONTACT_USES = ["vivienda", "oficina", "emprendimiento", "otro"] as const;
export type ContactUse = (typeof CONTACT_USES)[number];

export const CONTACT_USE_LABEL: Record<ContactUse, string> = {
  vivienda: "Vivienda",
  oficina: "Oficina",
  emprendimiento: "Emprendimiento",
  otro: "Otro",
};

export type ContactSubmissionRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  use_case: ContactUse;
  contacted: boolean;
  contacted_at: string | null;
  created_at: string;
  updated_at: string;
};
