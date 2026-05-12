"use client";

import { useActionState, useEffect, useState } from "react";
import { createUser, updateUser, deleteUser, type ActionState } from "./actions";
import { ROLES, type Role } from "@/lib/auth/admins";

export type UserRow = {
  id: string;
  email: string;
  role: Role;
  created_at: string;
};

type Props = {
  users: UserRow[];
  currentId: string;
};

const initialState: ActionState = { status: "idle" };

export function UsersClient({ users, currentId }: Props) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);

  return (
    <>
      <div className="flex items-end justify-between gap-6 mb-10">
        <div>
          <p className="eyebrow">Admin · Usuarios</p>
          <h1 className="display-2 mt-3">Usuarios</h1>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary">
          Nuevo usuario
        </button>
      </div>

      <div
        className="border border-line bg-bone overflow-hidden"
        style={{ borderRadius: "var(--radius-md)" }}
      >
        <table className="w-full text-sm">
          <thead className="bg-bone-soft text-ink-muted">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Email</th>
              <th className="text-left px-4 py-3 font-medium">Rol</th>
              <th className="text-left px-4 py-3 font-medium">Creado</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = u.id === currentId;
              return (
                <tr key={u.id} className="border-t border-line">
                  <td className="px-4 py-3 text-ink">{u.email || "—"}</td>
                  <td className="px-4 py-3">
                    <RolePill role={u.role} />
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {new Date(u.created_at).toLocaleDateString("es-AR")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setEditing(u)}
                        className="text-ink underline-offset-4 hover:underline"
                      >
                        Editar
                      </button>
                      {!isSelf && (
                        <form action={deleteUser}>
                          <input type="hidden" name="id" value={u.id} />
                          <button
                            type="submit"
                            className="text-terracotta underline-offset-4 hover:underline"
                          >
                            Eliminar
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {users.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-ink-muted">
                  Sin usuarios aún.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {creating && (
        <Modal title="Nuevo usuario" onClose={() => setCreating(false)}>
          <CreateForm onDone={() => setCreating(false)} />
        </Modal>
      )}
      {editing && (
        <Modal
          title="Editar usuario"
          subtitle={editing.email}
          onClose={() => setEditing(null)}
        >
          <EditForm user={editing} onDone={() => setEditing(null)} />
        </Modal>
      )}
    </>
  );
}

function RolePill({ role }: { role: Role }) {
  return (
    <span
      className={[
        "inline-flex items-center px-2 py-0.5 text-xs uppercase tracking-[0.14em]",
        role === "admin" ? "bg-forest text-bone" : "bg-sand text-ink",
      ].join(" ")}
      style={{ borderRadius: "var(--radius-sm)" }}
    >
      {role}
    </span>
  );
}

function Modal({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-5"
    >
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
      />
      <div
        className="relative bg-bone shadow-lift w-full max-w-md p-6 sm:p-8"
        style={{ borderRadius: "var(--radius-md)" }}
      >
        <header className="mb-6">
          <h2 className="text-xl font-medium tracking-tight text-ink">{title}</h2>
          {subtitle && <p className="text-sm text-ink-muted mt-1">{subtitle}</p>}
        </header>
        {children}
      </div>
    </div>
  );
}

function CreateForm({ onDone }: { onDone: () => void }) {
  const [state, formAction, pending] = useActionState(createUser, initialState);

  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state, onDone]);

  return (
    <form action={formAction} className="space-y-5">
      <Field label="Email" name="email" type="email" autoComplete="off" required />
      <Field
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
      />
      <SelectRole defaultValue="client" />
      {state.status === "error" && (
        <p className="text-sm text-terracotta">{state.message}</p>
      )}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onDone} className="btn-secondary">
          Cancelar
        </button>
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Creando…" : "Crear"}
        </button>
      </div>
    </form>
  );
}

function EditForm({ user, onDone }: { user: UserRow; onDone: () => void }) {
  const action = updateUser.bind(null, user.id);
  const [state, formAction, pending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state, onDone]);

  return (
    <form action={formAction} className="space-y-5">
      <Field
        label="Email"
        name="email"
        type="email"
        defaultValue={user.email}
        autoComplete="off"
      />
      <Field
        label="Nueva contraseña (opcional)"
        name="password"
        type="password"
        minLength={8}
        autoComplete="new-password"
        placeholder="Dejar vacío para no cambiar"
      />
      <SelectRole defaultValue={user.role} />
      {state.status === "error" && (
        <p className="text-sm text-terracotta">{state.message}</p>
      )}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onDone} className="btn-secondary">
          Cancelar
        </button>
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}

function SelectRole({ defaultValue }: { defaultValue: Role }) {
  return (
    <div className="space-y-2">
      <label htmlFor="role" className="block text-sm font-medium text-ink">Rol</label>
      <select
        id="role"
        name="role"
        defaultValue={defaultValue}
        className="w-full border border-line bg-bone-soft px-4 py-3 text-ink outline-none focus:border-ink"
        style={{ borderRadius: "var(--radius-sm)" }}
      >
        {ROLES.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>
    </div>
  );
}

function Field({
  label,
  name,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={name}
        name={name}
        suppressHydrationWarning
        className="w-full border border-line bg-bone-soft px-4 py-3 text-ink outline-none focus:border-ink"
        style={{ borderRadius: "var(--radius-sm)" }}
        {...rest}
      />
    </div>
  );
}
