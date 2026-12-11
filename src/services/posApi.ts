import { TransactionRecord } from '../types/pos';
import { Product, ProductEdit } from '../types/product';
import { DEFAULT_SETTINGS, StoreSettings } from '../types/settings';

// Ganti URL ini kalau nama Worker backend kamu berbeda.
const API_BASE = 'https://kasir-api-v2.widyaradigitalsolusindo.workers.dev';

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    if (data && typeof data.error === 'string') return data.error;
  } catch {
    // abaikan, pakai pesan default
  }
  return `${fallback} (kode ${res.status})`;
}

const TOKEN_KEY = 'kasirku-token';
let memoryToken: string | null = null;

function getToken(): string | null {
  if (memoryToken) return memoryToken;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function setToken(token: string | null) {
  memoryToken = token;
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // localStorage bisa diblokir di beberapa WebView; token tetap di memori
  }
}

// Dilempar saat sesi login habis atau token ditolak server.
export class AuthError extends Error {
  constructor(message = 'Sesi berakhir, silakan masukkan PIN lagi.') {
    super(message);
    this.name = 'AuthError';
    Object.setPrototypeOf(this, AuthError.prototype);
  }
}

export function hasSession(): boolean {
  return getToken() !== null;
}

export function logout() {
  setToken(null);
}

export async function login(pin: string): Promise<void> {
  const res = await request('/api/login', jsonInit('POST', { pin }), true);
  if (!res.ok) throw new Error(await readError(res, 'Gagal masuk'));
  const data = await res.json();
  setToken(String(data.token));
}

async function request(
  path: string,
  init?: RequestInit,
  skipAuthCheck = false
): Promise<Response> {
  const headers = new Headers(init?.headers);
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { cache: 'no-store', ...init, headers });
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Periksa koneksi internet.');
  }

  if (res.status === 401 && !skipAuthCheck) {
    setToken(null);
    throw new AuthError();
  }
  return res;
}

function jsonInit(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

// Ambil angka dari beberapa kemungkinan nama field (camelCase / snake_case).
function pickNumber(item: Record<string, unknown>, keys: string[]): number {
  for (const key of keys) {
    const raw = item[key];
    if (raw === undefined || raw === null || raw === '') continue;
    const num = typeof raw === 'number' ? raw : Number(String(raw));
    if (Number.isFinite(num)) return num;
  }
  return 0;
}

function parseActive(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') {
    return value !== '0' && value.toLowerCase() !== 'false';
  }
  return Boolean(value);
}

function mapProduct(item: Record<string, unknown>): Product {
  return {
    id: String(item.id ?? ''),
    name: String(item.name ?? item.nama ?? ''),
    sku: String(item.sku ?? item.kode ?? ''),
    category: String(item.category ?? item.kategori ?? 'Umum'),
    costPrice: pickNumber(item, ['costPrice', 'cost_price', 'hargaBeli', 'harga_beli']),
    sellPrice: pickNumber(item, ['sellPrice', 'sell_price', 'price', 'harga', 'harga_jual']),
    stock: pickNumber(item, ['stock', 'stok']),
    isActive: parseActive(item.isActive ?? item.is_active),
  } as Product;
}

export async function fetchProducts(): Promise<Product[]> {
  const res = await request('/api/products');
  if (!res.ok) throw new Error(await readError(res, 'Gagal memuat produk'));
  const data = await res.json();
  const list = Array.isArray(data) ? data : data.products ?? [];
  return list.map(mapProduct);
}

export async function createProduct(product: Product): Promise<void> {
  const res = await request('/api/products', jsonInit('POST', product));
  if (!res.ok) throw new Error(await readError(res, 'Gagal menyimpan produk'));
}

export async function updateProduct(
  id: string,
  changes: Partial<ProductEdit> & { stockDelta?: number }
): Promise<void> {
  const res = await request(
    `/api/products/${encodeURIComponent(id)}`,
    jsonInit('PATCH', changes)
  );
  if (!res.ok) throw new Error(await readError(res, 'Gagal mengubah produk'));
}

export async function deleteProduct(id: string): Promise<void> {
  const res = await request(`/api/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(await readError(res, 'Gagal menghapus produk'));
}

export async function submitCheckout(payload: unknown): Promise<TransactionRecord> {
  const res = await request('/api/checkout', jsonInit('POST', payload));
  if (!res.ok) throw new Error(await readError(res, 'Transaksi gagal disimpan'));
  const data = await res.json();
  return data.transaction as TransactionRecord;
}

export async function fetchTransactions(): Promise<TransactionRecord[]> {
  const res = await request('/api/transactions?limit=500');
  if (!res.ok) throw new Error(await readError(res, 'Gagal memuat riwayat'));
  const data = await res.json();
  return (data.transactions ?? []) as TransactionRecord[];
}

export async function fetchSettings(): Promise<StoreSettings> {
  const res = await request('/api/settings');
  if (!res.ok) throw new Error(await readError(res, 'Gagal memuat pengaturan toko'));
  const data = await res.json();
  return { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) };
}

export async function saveSettings(settings: StoreSettings): Promise<StoreSettings> {
  const res = await request('/api/settings', jsonInit('POST', settings));
  if (!res.ok) throw new Error(await readError(res, 'Gagal menyimpan pengaturan toko'));
  const data = await res.json();
  return { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) };
}
