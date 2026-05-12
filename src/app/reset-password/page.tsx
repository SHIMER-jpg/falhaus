import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const metadata = {
  title: "Definir contraseña — Falhaus",
};

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;

  if (status === "done") {
    return (
      <AuthShell
        eyebrow="Listo"
        title="Contraseña actualizada"
        footer={
          <Link href="/" className="hover:text-ink transition-colors">
            ← Volver al inicio
          </Link>
        }
      >
        <p className="body text-ink-muted">
          Tu contraseña se guardó correctamente. Pronto vas a poder acceder a tu
          cuenta para gestionar cotizaciones.
        </p>
      </AuthShell>
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <AuthShell
        eyebrow="Acceso"
        title="Enlace inválido o vencido"
        lede="El enlace para definir tu contraseña no es válido o ya expiró."
        footer={
          <Link href="/" className="hover:text-ink transition-colors">
            ← Volver al inicio
          </Link>
        }
      >
        <Link href="/forgot-password" className="btn-primary">
          Solicitar uno nuevo
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Acceso"
      title="Definí tu contraseña"
      lede={
        <>
          Elegí una contraseña nueva para{" "}
          <span className="text-ink">{user.email}</span>.
        </>
      }
      footer={
        <Link href="/" className="hover:text-ink transition-colors">
          ← Volver al inicio
        </Link>
      }
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
