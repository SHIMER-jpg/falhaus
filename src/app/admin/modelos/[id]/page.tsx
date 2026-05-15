import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { requireAdmin } from "@/lib/auth/guard";
import { adminGetModelEditPayload } from "@/lib/models/admin";
import { resolveImageUrl } from "@/lib/models/storage";
import { ModelEditor } from "./ModelEditor";

export const metadata = { title: "Editar modelo — Admin" };
export const dynamic = "force-dynamic";

export default async function ModelEditPage(
  props: PageProps<"/admin/modelos/[id]">,
) {
  await requireAdmin();
  const { id } = await props.params;
  const payload = await adminGetModelEditPayload(id);
  if (!payload) notFound();

  return (
    <>
      <Navbar variant="solid" />
      <main className="flex-1 pt-16 sm:pt-20">
        <div className="container-page py-6 sm:py-8">
          <div className="flex items-start justify-between gap-6 mb-8">
            <div>
              <p className="eyebrow">Admin · Modelos</p>
              <h1 className="display-2 mt-3">{payload.name || "Modelo sin nombre"}</h1>
              <p className="lede mt-3 text-ink-muted">{payload.slug}</p>
            </div>
            <Link href="/admin/modelos" className="btn-secondary">← Volver</Link>
          </div>

          <ModelEditor
            payload={payload}
            initialImages={payload.image_keys.map((key) => ({
              key,
              url: resolveImageUrl(key),
            }))}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
