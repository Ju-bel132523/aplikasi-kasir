import { FormEvent, useState } from 'react';
import { Product, ProductCategory } from '../types/product';
import { formatRupiah } from '../utils/formatCurrency';

const FORM_CATEGORIES: Exclude<ProductCategory, 'Semua'>[] = [
  'Makanan',
  'Minuman',
  'Kebutuhan Harian',
  'Aksesoris',
];

interface ProductsPageProps {
  products: Product[];
  onAddProduct: (newProduct: Omit<Product, 'id'>) => Promise<boolean>;
  onAdjustStock: (productId: string, delta: number) => void;
  onDeleteProduct: (productId: string) => void;
}

export function ProductsPage({
  products,
  onAddProduct,
  onAdjustStock,
  onDeleteProduct,
}: ProductsPageProps) {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] =
    useState<Exclude<ProductCategory, 'Semua'>>('Makanan');
  const [costPrice, setCostPrice] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [stock, setStock] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || saving) return;

    setSaving(true);
    const ok = await onAddProduct({
      name: name.trim(),
      sku: sku.trim().toUpperCase() || `PRD-${products.length + 1}`,
      category,
      costPrice: Math.max(0, Number(costPrice) || 0),
      sellPrice: Math.max(0, Number(sellPrice) || 0),
      stock: Math.max(0, Math.floor(Number(stock) || 0)),
      isActive: true,
    });
    setSaving(false);

    if (!ok) return;

    setName('');
    setSku('');
    setCostPrice('');
    setSellPrice('');
    setStock('');
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <h2 className="text-base font-bold text-slate-900">Tambah Produk Baru</h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama produk (contoh: Es Teh Manis)"
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
          />
          <input
            type="text"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="Kode SKU (opsional)"
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as Exclude<ProductCategory, 'Semua'>)
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
          >
            {FORM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="Stok awal"
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
          />
          <input
            type="number"
            min={0}
            value={costPrice}
            onChange={(e) => setCostPrice(e.target.value)}
            placeholder="Harga modal (Rp)"
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
          />
          <input
            type="number"
            min={0}
            value={sellPrice}
            onChange={(e) => setSellPrice(e.target.value)}
            placeholder="Harga jual (Rp)"
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60 sm:w-auto sm:px-6"
        >
          {saving ? 'Menyimpan...' : 'Simpan Produk'}
        </button>
      </form>

      <div className="space-y-2.5">
        <h2 className="text-base font-bold text-slate-900">
          Daftar Stok Produk ({products.length})
        </h2>

        {products.map((product) => {
          const isLowStock = product.stock <= 5;
          return (
            <div
              key={product.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    {product.sku}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {product.category}
                  </span>
                  {isLowStock && (
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      Stok Menipis
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {product.name}
                </p>
                <p className="text-xs text-slate-600">
                  Modal: {formatRupiah(product.costPrice)} • Jual:{' '}
                  <span className="font-semibold text-teal-800">
                    {formatRupiah(product.sellPrice)}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAdjustStock(product.id, -1)}
                  className="h-8 w-8 rounded-lg border border-slate-300 font-bold text-slate-700"
                >
                  -
                </button>
                <span className="min-w-14 text-center text-xs font-bold text-slate-900">
                  Stok: {product.stock}
                </span>
                <button
                  type="button"
                  onClick={() => onAdjustStock(product.id, 1)}
                  className="h-8 w-8 rounded-lg border border-slate-300 font-bold text-slate-700"
                >
                  +
                </button>
              </div>

              <div className="flex w-full justify-end gap-2">
                {confirmDeleteId === product.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteProduct(product.id);
                        setConfirmDeleteId(null);
                      }}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Ya, hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Batal
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(product.id)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
