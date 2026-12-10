import { Product } from '../types/product';

const API_BASE = 'https://kasir-api.widyaradigitalsolusindo.workers.dev';

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch(`${API_BASE}/api/products`);
  if (!res.ok) {
    throw new Error('Gagal memuat produk dari server');
  }
  const data = await res.json();
  const list = Array.isArray(data) ? data : data.products ?? [];

  return list.map((item: Record<string, unknown>) => {
    const unitPrice = Number(item.sellPrice ?? item.price ?? 0);
    return {
      id: String(item.id ?? ''),
      name: String(item.name ?? ''),
      sku: String(item.sku ?? ''),
      category: String(item.category ?? 'Umum'),
      costPrice: Number(item.costPrice ?? 0),
      sellPrice: unitPrice,
      stock: Number(item.stock ?? 0),
      isActive: item.isActive === undefined ? true : Boolean(item.isActive),
    } as Product;
  });
}

export async function createProduct(product: Product): Promise<void> {
  const payload = {
    ...product,
    price: product.sellPrice,
  };

  const res = await fetch(`${API_BASE}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error('Gagal menyimpan produk baru ke server');
  }
}

export async function submitCheckout(payload: unknown): Promise<void> {
  const res = await fetch(`${API_BASE}/api/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error('Gagal mengirim transaksi checkout ke server');
  }
}
