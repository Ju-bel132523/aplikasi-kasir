import { Product } from '../types/product';
import { formatRupiah } from '../utils/formatCurrency';

interface ProductGridProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export function ProductGrid({ products, onSelectProduct }: ProductGridProps) {
  const activeProducts = products.filter((item) => item.isActive);

  if (activeProducts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        Produk tidak ditemukan. Coba kata kunci atau kategori lain.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {activeProducts.map((product) => {
        const isOutOfStock = product.stock <= 0;
        const isLowStock = product.stock > 0 && product.stock <= 5;

        return (
          <button
            key={product.id}
            type="button"
            disabled={isOutOfStock}
            onClick={() => onSelectProduct(product)}
            className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
              isOutOfStock
                ? 'cursor-not-allowed border-slate-200 bg-slate-100 opacity-60'
                : 'border-slate-200 bg-white active:scale-[0.98] hover:border-teal-600'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {product.sku}
                </span>
                {isOutOfStock ? (
                  <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                    Habis
                  </span>
                ) : isLowStock ? (
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                    Sisa {product.stock}
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-slate-500">
                    Stok {product.stock}
                  </span>
                )}
              </div>

              <p className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
                {product.name}
              </p>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-100">
              <p className="text-sm font-bold text-teal-800">
                {formatRupiah(product.sellPrice)}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
