import { Product } from '../types/product';

const API_BASE = 'https://kasir-api-v2.widyaradigitalsolusindo.workers.dev';

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch(`${API_BASE}/api/products`);
  if (!res.ok) {
    throw new Error('Gagal memuat produk dari server');
  }
  const data = await res.json();
  const list = Array.isArray(data) ? data : data.products ?? [];

  return list.map((item: Record<string, unknown>) => {
    return {
      id: String(item.id ?? ''),
      name: String(item.name ?? item.nama ?? ''),
      sku: String(item.sku ?? item.kode ?? ''),
      category: String(item.category ?? item.kategori ?? 'Umum'),
      costPrice: pickNumber(item, [
        'costPrice', 'cost_price', 'hargaBeli', 'harga_beli', 'cost', 'modal',
      ]),
      sellPrice: pickNumber(item, [
        'sellPrice', 'sell_price', 'price', 'harga', 'hargaJual', 'harga_jual', 'selling_price',
      ]),
      stock: pickNumber(item, ['stock', 'stok', 'qty', 'quantity']),
      isActive: parseActive(item.isActive ?? item.is_active ?? item.active),
    } as Product;
  });
}

// Ambil angka dari beberapa kemungkinan nama field (camelCase / snake_case / Indonesia).
// Mendukung nilai angka maupun string angka seperti "15000".
function pickNumber(item: Record<string, unknown>, keys: string[]): number {
  for (const key of keys) {
    const raw = item[key];
    if (raw === undefined || raw === null || raw === '') continue;
    const num =
      typeof raw === 'number' ? raw : Number(String(raw));
    if (Number.isFinite(num)) return num;
  }
  return 0;
}

function parseActive(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value !== '0' && value.toLowerCase() !== 'false';
  return Boolean(value);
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
