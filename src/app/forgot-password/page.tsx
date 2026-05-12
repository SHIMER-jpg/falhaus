import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export const metadata = {
  title: "Recuperar contraseña — Falhaus",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      eyebrow="Acceso"
      title="Recuperar contraseña"
      lede="Ingresá el email asociado a tu cuenta y te enviaremos un enlace para definir una nueva contraseña."
      footer={
        <Link href="/" className="hover:text-ink transition-colors">
          ← Volver al inicio
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
