export interface CategoryItem {
  id: string;
  name: string;
  parentId?: string | null;
  subCategories?: Array<{ id: string; name: string }>;
}

export interface CategoryStore {
  categories: CategoryItem[];
  loading: boolean;
  error: string | null;
  fetchCategories: (keyword?: string) => Promise<CategoryItem[]>;
}
