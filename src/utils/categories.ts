import { Product } from '../types/product';

export const ALL_CATEGORY = 'Semua';

// Urutan kategori utama; kategori lain (kalau ada di database) menyusul di belakang.
const CATEGORY_ORDER = ['Makanan', 'Minuman', 'Kebutuhan Harian', 'Aksesoris'];

const CATEGORY_ICONS: Record<string, string> = {
  Makanan: '🍜',
  Minuman: '🥤',
  'Kebutuhan Harian': '🧴',
  Aksesoris: '🔌',
};

export function categoryIcon(name: string): string {
  if (name === ALL_CATEGORY) return '🗂️';
  return CATEGORY_ICONS[name] ?? '📦';
}

export interface CategorySummary {
  name: string;
  count: number;
}

// Ringkasan kategori dari produk aktif; kategori tanpa barang tidak ditampilkan.
export function buildCategories(products: Product[]): CategorySummary[] {
  const counts = new Map<string, number>();
  for (const product of products) {
    if (!product.isActive) continue;
    counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  }

  const known = CATEGORY_ORDER.filter((name) => counts.has(name));
  const others = [...counts.keys()]
    .filter((name) => !CATEGORY_ORDER.includes(name))
    .sort((a, b) => a.localeCompare(b, 'id'));

  return [...known, ...others].map((name) => ({
    name,
    count: counts.get(name) ?? 0,
  }));
}
