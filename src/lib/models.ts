import { promises as fs } from "node:fs";
import path from "node:path";

export type ModelSpec = { label: string; value: string };

export type ModelData = {
  area: string;
  price: string;
  description: string;
  dimensions: string;
  specs: ModelSpec[];
  materials: string[];
  category?: string;
  installation?: string;
  uses?: string[];
  customization?: string;
};

export type Model = {
  slug: string;
  name: string;
  tagline: string;
};

export type ModelDetail = Model & ModelData & { images: string[] };

export const MODELS: Model[] = [
  { slug: "nomada",    name: "Nómada",    tagline: "Tu espacio listo para ir donde vos quieras." },
  { slug: "horizonte", name: "Horizonte", tagline: "Luz, diseño y paisaje en una casa modular contemporánea lista para habitar, trabajar o emprender." },
  { slug: "nova",      name: "Nova",      tagline: "Diseño, tecnología y confort premium en un espacio modular de alto impacto." },
  { slug: "refugio",   name: "Refugio",   tagline: "Un espacio compacto, resistente y listo para sumar donde lo necesites." },
  { slug: "altavista", name: "Altavista", tagline: "Más superficie, más posibilidades y una nueva forma de habitar en altura." },
];

export function getModel(slug: string): Model | undefined {
  return MODELS.find((m) => m.slug === slug);
}

export function getAdjacentModels(slug: string): { prev: Model; next: Model } {
  const i = MODELS.findIndex((m) => m.slug === slug);
  const len = MODELS.length;
  return {
    prev: MODELS[(i - 1 + len) % len],
    next: MODELS[(i + 1) % len],
  };
}

const IMAGE_RE = /\.(png|jpe?g|webp|avif)$/i;

export async function getModelImages(slug: string): Promise<string[]> {
  const dir = path.join(process.cwd(), "public", slug);
  try {
    const files = await fs.readdir(dir);
    return files
      .filter((f) => IMAGE_RE.test(f))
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

export async function getModelData(slug: string): Promise<ModelData | null> {
  const file = path.join(process.cwd(), "src", "data", "models", `${slug}.json`);
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as ModelData;
  } catch {
    return null;
  }
}

export async function getModelDetail(slug: string): Promise<ModelDetail | null> {
  const model = getModel(slug);
  if (!model) return null;
  const [data, images] = await Promise.all([
    getModelData(slug),
    getModelImages(slug),
  ]);
  if (!data) return null;
  return { ...model, ...data, images };
}
