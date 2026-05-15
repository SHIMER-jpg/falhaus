export type ModelSpec = { label: string; value: string };

export type ModelRow = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  dimensions: string;
  area: string;
  image_keys: string[];
  category: string;
  installation: string;
  customization: string;
  uses: string[];
  specs: ModelSpec[];
  materials: string[];
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type ModelVariantRow = {
  id: string;
  model_id: string;
  name: string;
  surface_m2: number | null;
  units_per_container: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ModelItemRow = {
  id: string;
  model_id: string;
  name: string;
  is_mandatory: boolean;
  min_qty: number;
  max_qty: number;
  default_qty: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type VariantItemPriceRow = {
  variant_id: string;
  item_id: string;
  fob_price_usd: number;
  created_at: string;
  updated_at: string;
};

export type ModelSummary = Pick<ModelRow, "id" | "slug" | "name" | "tagline" | "published" | "sort_order">;

export type ModelDetail = ModelRow & {
  images: string[];
  variants: ModelVariantRow[];
};

export type ModelEditPayload = ModelRow & {
  variants: ModelVariantRow[];
  items: ModelItemRow[];
  prices: VariantItemPriceRow[];
};
