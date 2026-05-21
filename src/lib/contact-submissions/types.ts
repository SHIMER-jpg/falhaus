export type ContactSubmissionRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  use_case: string;
  contacted: boolean;
  contacted_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ContactModelOption = {
  slug: string;
  name: string;
};
