export type Item = {
  id: string;
  name?: string | null;
  category?: string | null;
  price?: number | null;
  vegan?: boolean;
  allergens?: string[];
};

export type ItemsPage = {
  items: Item[];
  total?: number;
  next?: string | null;
};