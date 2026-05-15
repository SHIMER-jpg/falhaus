// One-shot seed: load src/data/models/*.json + public/{slug}/ into the new
// DB tables. Idempotent: upserts models by slug; for Nómada, fully refreshes
// variants/items/prices each run. Run with:
//
//   node --env-file=.env.local scripts/seed-models.mjs
//
// (from the web/ directory)

import { promises as fs } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const ROOT = path.resolve(import.meta.dirname, "..");

const MODELS = [
  { slug: "nomada",    name: "Nómada",    tagline: "Tu espacio listo para ir donde vos quieras.",                                                                              sort_order: 0 },
  { slug: "horizonte", name: "Horizonte", tagline: "Luz, diseño y paisaje en una casa modular contemporánea lista para habitar, trabajar o emprender.",                          sort_order: 1 },
  { slug: "nova",      name: "Nova",      tagline: "Diseño, tecnología y confort premium en un espacio modular de alto impacto.",                                                sort_order: 2 },
  { slug: "refugio",   name: "Refugio",   tagline: "Un espacio compacto, resistente y listo para sumar donde lo necesites.",                                                     sort_order: 3 },
  { slug: "altavista", name: "Altavista", tagline: "Más superficie, más posibilidades y una nueva forma de habitar en altura.",                                                  sort_order: 4 },
];

const IMG_RE = /\.(png|jpe?g|webp|avif)$/i;

async function listPublicImages(slug) {
  const dir = path.join(ROOT, "public", slug);
  try {
    const files = await fs.readdir(dir);
    return files
      .filter((f) => IMG_RE.test(f))
      .sort((a, b) => {
        const aHero = /hero/i.test(a) ? 0 : 1;
        const bHero = /hero/i.test(b) ? 0 : 1;
        if (aHero !== bHero) return aHero - bHero;
        return a.localeCompare(b, "en", { numeric: true });
      })
      .map((f) => `/${slug}/${f}`);
  } catch {
    return [];
  }
}

async function loadJson(slug) {
  const p = path.join(ROOT, "src", "data", "models", `${slug}.json`);
  try {
    const raw = await fs.readFile(p, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// Nómada item catalog matching the FHS spreadsheet.
// Items checked-by-default on 36m² (per screenshot): BASE, 2 HABITACIONES,
// PISO SPC, CONEXIONES ELECTRICAS, BAÑO, COCINA, TERMOTANQUE, ANAFE ELECTRICO,
// INODORO INTELIGENTE.
const NOMADA_ITEMS = [
  { name: "BASE",                       mandatory: true,  default_on: true,  price_36: 5500 },
  { name: "2 HABITACIONES",             mandatory: false, default_on: true,  price_36: 270 },
  { name: "PISO VINÍLICO",              mandatory: false, default_on: false, price_36: 220 },
  { name: "PISO SPC",                   mandatory: false, default_on: true,  price_36: 400 },
  { name: "PANEL DE PARED INTERIOR",    mandatory: false, default_on: false, price_36: 900 },
  { name: "CONEXIONES ELÉCTRICAS",      mandatory: false, default_on: true,  price_36: 200 },
  { name: "REVESTIMIENTO EXTERIOR",     mandatory: false, default_on: false, price_36: 500 },
  { name: "BAÑO",                       mandatory: false, default_on: true,  price_36: 720 },
  { name: "COCINA",                     mandatory: false, default_on: true,  price_36: 400 },
  { name: "PISO RADIANTE",              mandatory: false, default_on: false, price_36: 820 },
  { name: "TERMOTANQUE",                mandatory: false, default_on: true,  price_36: 130 },
  { name: "ANAFE ELÉCTRICO",            mandatory: false, default_on: true,  price_36: 110 },
  { name: "CAMPANA EXTRACTORA",         mandatory: false, default_on: false, price_36: 220 },
  { name: "INODORO INTELIGENTE",        mandatory: false, default_on: true,  price_36: 230 },
  { name: "PUERTA BLINDADA",            mandatory: false, default_on: false, price_36: 380 },
  { name: "CERRADURA ELECTRÓNICA",      mandatory: false, default_on: false, price_36: 120 },
  { name: "CAMBIO A VENTANAS FRANCESAS",mandatory: false, default_on: false, price_36: 780 },
  { name: "FRENTE VIDRIADO",            mandatory: false, default_on: false, price_36: 600 },
  { name: "HORNO ELÉCTRICO",            mandatory: false, default_on: false, price_36: 490 },
  { name: "CORTINAS MANUALES",          mandatory: false, default_on: false, price_36: 240 },
  { name: "CORTINAS ELÉCTRICAS",        mandatory: false, default_on: false, price_36: 270 },
  { name: "AISLAMIENTO DE PU",          mandatory: false, default_on: false, price_36: 1300 },
  { name: "GALERÍA Y TECHO",            mandatory: false, default_on: false, price_36: 1900 },
];

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }
  const sb = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

  // --- 1) Upsert the 5 model rows ----------------------------------------
  for (const m of MODELS) {
    const data = (await loadJson(m.slug)) ?? {};
    const images = await listPublicImages(m.slug);
    const row = {
      slug: m.slug,
      name: m.name,
      tagline: m.tagline,
      description: data.description ?? "",
      dimensions: data.dimensions ?? "",
      area: data.area ?? "",
      image_keys: images,
      category: data.category ?? "",
      installation: data.installation ?? "",
      customization: data.customization ?? "",
      uses: data.uses ?? [],
      specs: data.specs ?? [],
      materials: data.materials ?? [],
      sort_order: m.sort_order,
      published: true,
    };
    const { error } = await sb.from("models").upsert(row, { onConflict: "slug" });
    if (error) {
      console.error(`upsert model ${m.slug} failed:`, error);
      process.exit(1);
    }
    console.log(`✓ model upserted: ${m.slug} (${images.length} images)`);
  }

  // --- 2) Nómada: variants + items + prices ------------------------------
  const { data: nomada, error: nErr } = await sb
    .from("models")
    .select("id")
    .eq("slug", "nomada")
    .single();
  if (nErr || !nomada) {
    console.error("could not find nomada row:", nErr);
    process.exit(1);
  }
  const nomadaId = nomada.id;

  // Wipe existing variants/items to keep the seed idempotent. Prices
  // cascade via FK.
  await sb.from("model_variants").delete().eq("model_id", nomadaId);
  await sb.from("model_items").delete().eq("model_id", nomadaId);

  const { data: variants, error: vErr } = await sb
    .from("model_variants")
    .insert([
      { model_id: nomadaId, name: "36m²", surface_m2: 36, units_per_container: 2, sort_order: 0 },
      { model_id: nomadaId, name: "72m²", surface_m2: 72, units_per_container: 1, sort_order: 1 },
    ])
    .select("id, name");
  if (vErr) {
    console.error("insert variants failed:", vErr);
    process.exit(1);
  }
  const v36 = variants.find((v) => v.name === "36m²");
  const v72 = variants.find((v) => v.name === "72m²");

  const itemRows = NOMADA_ITEMS.map((it, i) => ({
    model_id: nomadaId,
    name: it.name,
    is_mandatory: it.mandatory,
    min_qty: 0,
    max_qty: 1,
    default_qty: it.default_on || it.mandatory ? 1 : 0,
    sort_order: i,
  }));
  const { data: insertedItems, error: iErr } = await sb
    .from("model_items")
    .insert(itemRows)
    .select("id, name, sort_order");
  if (iErr) {
    console.error("insert items failed:", iErr);
    process.exit(1);
  }

  // Build prices: 36m² gets the spreadsheet prices; 72m² gets no rows yet
  // (FHS fills in admin once they have the numbers).
  const priceRows = insertedItems.map((row) => {
    const def = NOMADA_ITEMS.find((it) => it.name === row.name);
    return {
      variant_id: v36.id,
      item_id: row.id,
      fob_price_usd: def?.price_36 ?? 0,
    };
  });
  const { error: pErr } = await sb.from("variant_item_prices").insert(priceRows);
  if (pErr) {
    console.error("insert prices failed:", pErr);
    process.exit(1);
  }

  console.log(`✓ Nómada: 2 variants, ${insertedItems.length} items, ${priceRows.length} prices (36m² only)`);
  console.log("done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
