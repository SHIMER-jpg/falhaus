export type QuoteSessionItem = { name: string; qty: number };

export type QuoteSessionRow = {
  id: string;
  user_id: string | null;
  user_email: string;
  model_id: string | null;
  model_slug: string;
  model_name: string;
  variant_id: string | null;
  variant_name: string;
  selected_items: QuoteSessionItem[];
  last_total_usd: number | null;
  closed: boolean;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type QuoteSessionSummary = Pick<
  QuoteSessionRow,
  | "id"
  | "user_email"
  | "model_name"
  | "variant_name"
  | "last_total_usd"
  | "closed"
  | "updated_at"
>;
