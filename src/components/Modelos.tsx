import "server-only";
import Image from "next/image";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { resolveImageUrl } from "@/lib/models";
import { getPublicSiteConfig } from "@/lib/fhs-config/site";

type Cover = {
  slug: string;
  name: string;
  tagline: string;
  cover: string | null;
};

const SPANS = [
  "sm:col-span-2 lg:col-span-2 lg:row-span-2",
  "",
  "",
  "",
  "",
] as const;

async function loadCovers(): Promise<Cover[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("models")
    .select("slug, name, tagline, image_keys")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error || !data) return [];
  return data.map((m) => {
    const keys = (m.image_keys ?? []) as string[];
    return {
      slug: m.slug as string,
      name: m.name as string,
      tagline: m.tagline as string,
      cover: keys[0] ? resolveImageUrl(keys[0]) : null,
    };
  });
}

export async function Modelos() {
  const [models, { usdPerM2 }] = await Promise.all([
    loadCovers(),
    getPublicSiteConfig(),
  ]);

  return (
    <section id="modelos" className="border-t border-line bg-bone">
      <div className="container-page py-14 sm:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <p className="eyebrow mb-3">Modelos</p>
            <h2 className="display-2 max-w-2xl">Conocé nuestros módulos.</h2>
          </div>
          <p className="body-sm text-ink-muted max-w-sm lg:text-right">
            Cada modelo está pensado para un uso distinto. Elegí el que mejor se
            adapta a tu proyecto.
            <br />
            <span className="text-ink">
              Desde USD {usdPerM2.toLocaleString("es-AR")} / m².
            </span>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:auto-rows-[18rem]">
          {models.map((m, i) => (
            <ModeloCard key={m.slug} model={m} span={SPANS[i] ?? ""} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ModeloCard({ model, span }: { model: Cover; span: string }) {
  const hasImage = Boolean(model.cover);
  return (
    <Link
      href={`/modelos/${model.slug}`}
      aria-label={`Ver modelo ${model.name}`}
      className={`group relative isolate overflow-hidden bg-sand aspect-[4/3] lg:aspect-auto lg:h-full ${span}`}
    >
      {hasImage ? (
        <Image
          src={model.cover as string}
          alt={`Modelo ${model.name}`}
          fill
          sizes="(min-width: 1024px) 50vw, (min-width: 640px) 100vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center bg-bone-soft">
          <p className="eyebrow text-ink-subtle">Próximamente</p>
        </div>
      )}

      <div
        className={`absolute inset-0 pointer-events-none ${
          hasImage
            ? "bg-gradient-to-t from-ink/80 via-ink/15 to-transparent"
            : ""
        }`}
      />

      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
        <h3
          className={`display-3 ${
            hasImage ? "text-bone" : "text-ink"
          }`}
        >
          {model.name}
        </h3>
        <p
          className={`body-sm mt-1 ${
            hasImage ? "text-bone/80" : "text-ink-muted"
          }`}
        >
          {model.tagline}
        </p>
      </div>
    </Link>
  );
}
