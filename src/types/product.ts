export type ProductCategory =
  | 'Semua'
  | 'Makanan'
  | 'Minuman'
  | 'Kebutuhan Harian'
  | 'Aksesoris';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: Exclude<ProductCategory, 'Semua'>;
  costPrice: number;
  sellPrice: number;
  stock: number;
  isActive: boolean;
}

export interface ProductEdit {
  name: string;
  sku: string;
  category: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
}
