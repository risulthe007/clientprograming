export type Item = {
  id: string;
  artist?: string | null;
  stage?: string | null;
  day?: string | null;
  start?: string | null;
  length_min?: number | null;
  genre?: string | null;
  image?: string | null;
  members?: string[] | null;
};

export type ItemsPage = {
  items: Item[];
  total?: number;
  next?: string | null;
};