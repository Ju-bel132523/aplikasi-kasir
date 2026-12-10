import { Product } from '../types/product';
import { TransactionRecord } from '../types/pos';

const API_BASE_URL = 'https://kasir-api.widyaradigitalsolusindo.workers.dev';

interface D1ProductRow {
  id: string;
  name: string;
  sku: string;
  category: string;
  cost_price: number;
  sell_price: number;
  stock: number;
  is_active: number;
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URL}/api/products`);
  if (!response.ok) {
    throw new Error('Gagal memuat daftar produk dari server');
  }

  const data = (await response.json()) as { products?: D1ProductRow[] };
  const rows = data.products ?? [];

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    sku: row.sku,
    category: row.category,
    costPrice: Number(row.cost_price ?? 0),
    price: Number(row.sell_price ?? 0),
    stock: Number(row.stock ?? 0),
  }));
}

export async function createProduct(product: Product): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: product.id,
      name: product.name,
      sku: product.sku,
      category: product.category,
      costPrice: product.costPrice,
      sellPrice: product.price,
      stock: product.stock,
    }),
  });

  if (!response.ok) {
    throw new Error('Gagal menyimpan produk baru ke database');
  }
}

export async function submitCheckout(transaction: TransactionRecord): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: transaction.id,
      invoiceNumber: transaction.invoiceNumber,
      createdAt: transaction.createdAt,
      items: transaction.items.map((item) => ({
        productId: item.productId,
        qty: item.qty,
      })),
      subtotal: transaction.subtotal,
      discountAmount: transaction.discountAmount,
      totalAmount: transaction.totalAmount,
      paymentMethod: transaction.paymentMethod,
      cashReceived: transaction.cashReceived,
      changeAmount: transaction.changeAmount,
    }),
  });

  if (!response.ok) {
    throw new Error('Gagal menyimpan transaksi ke database');
  }
}
