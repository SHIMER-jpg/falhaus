import { signOut } from "@/lib/auth/actions";

type Props = {
  /** Path to redirect to after sign-out. Must start with "/". */
  next?: string;
  className?: string;
  label?: string;
};

export function SignOutButton({ next = "/", className = "btn-secondary", label = "Cerrar sesión" }: Props) {
  return (
    <form action={signOut}>
      <input type="hidden" name="next" value={next} />
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}
