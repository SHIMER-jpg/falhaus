import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { requireAdmin } from "@/lib/auth/guard";
import { adminListModels } from "@/lib/models/admin";
import { ModelsAdminClient } from "./ModelsAdminClient";

export const metadata = { title: "Modelos — Admin" };
export const dynamic = "force-dynamic";

export default async function ModelosAdminPage() {
  await requireAdmin();
  const models = await adminListModels();

  return (
    <>
      <Navbar variant="solid" />
      <main className="flex-1 pt-16 sm:pt-20">
        <div className="container-page py-6 sm:py-8">
          <ModelsAdminClient models={models} />

          <p className="mt-10">
            <Link href="/admin" className="btn-secondary">← Volver al panel</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
