"use client";

import { generateQuotePdfAction, type QuotePdfClientInput } from "./pdf-action";

/**
 * Calls the server action that renders the PDF and triggers a browser
 * download. Throws on failure so callers can surface the error in their UI.
 */
export async function downloadQuotePdf(input: QuotePdfClientInput) {
  const res = await generateQuotePdfAction(input);
  if (!res.ok) throw new Error(res.error);

  const bin = atob(res.base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const blob = new Blob([new Uint8Array(bytes).buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = res.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
