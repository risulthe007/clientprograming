export type Item = {
  id: number;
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