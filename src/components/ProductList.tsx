import { Product } from '../types/product';
import { formatRupiah } from '../utils/formatCurrency';

interface ProductListProps {
  products: Product[];
  cartQty: Record<string, number>;
  onSelectProduct: (product: Product) => void;
}

export function ProductList({ products, cartQty, onSelectProduct }: ProductListProps) {
  const activeProducts = products.filter((item) => item.isActive);

  if (activeProducts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        Produk tidak ditemukan. Coba kata kunci atau kategori lain.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {activeProducts.map((product) => {
        const isOutOfStock = product.stock <= 0;
        const isLowStock = product.stock > 0 && product.stock <= 5;
        const inCart = cartQty[product.id] ?? 0;

        return (
          <li key={product.id}>
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => onSelectProduct(product)}
              className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition ${
                isOutOfStock
                  ? 'cursor-not-allowed bg-slate-50 opacity-60'
                  : 'active:bg-teal-50 hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {product.name}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500">
                  <span>{product.sku}</span>
                  {isOutOfStock ? (
                    <span className="font-semibold text-rose-700">Habis</span>
                  ) : isLowStock ? (
                    <span className="font-semibold text-amber-700">
                      Sisa {product.stock}
                    </span>
                  ) : (
                    <span>Stok {product.stock}</span>
                  )}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                {inCart > 0 && (
                  <span className="rounded-full bg-teal-700 px-2 py-0.5 text-[11px] font-bold text-white">
                    {inCart}
                  </span>
                )}
                <span className="text-sm font-bold text-teal-800">
                  {formatRupiah(product.sellPrice)}
                </span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
