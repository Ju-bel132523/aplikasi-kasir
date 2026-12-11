import { useMemo, useState } from 'react';
import { CartPanel } from '../components/CartPanel';
import { CategoryFolders } from '../components/CategoryFolders';
import { ProductList } from '../components/ProductList';
import {
  CartItem,
  DiscountType,
  PaymentMethod,
} from '../types/pos';
import { Product } from '../types/product';
import { formatRupiah } from '../utils/formatCurrency';
import { ALL_CATEGORY, buildCategories, categoryIcon } from '../utils/categories';

interface PosPageProps {
  products: Product[];
  cart: CartItem[];
  discountType: DiscountType;
  onChangeDiscountType: (type: DiscountType) => void;
  discountValue: number;
  onChangeDiscountValue: (value: number) => void;
  paymentMethod: PaymentMethod;
  onChangePaymentMethod: (method: PaymentMethod) => void;
  cashReceived: number;
  onChangeCashReceived: (amount: number) => void;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  changeAmount: number;
  onSelectProduct: (product: Product) => void;
  onUpdateQty: (productId: string, nextQty: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onCheckout: () => Promise<{ ok: boolean; message: string }>;
}

export function PosPage({
  products,
  cart,
  discountType,
  onChangeDiscountType,
  discountValue,
  onChangeDiscountValue,
  paymentMethod,
  onChangePaymentMethod,
  cashReceived,
  onChangeCashReceived,
  subtotal,
  discountAmount,
  totalAmount,
  changeAmount,
  onSelectProduct,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCheckout,
}: PosPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  // null = halaman folder kategori; selain itu = isi satu kategori
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  const categories = useMemo(() => buildCategories(products), [products]);
  const activeCount = useMemo(
    () => products.filter((product) => product.isActive).length,
    [products]
  );

  const cartQty = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cart) map[item.productId] = item.qty;
    return map;
  }, [cart]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const keyword = searchQuery.trim().toLowerCase();

  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      if (keyword) {
        return (
          product.name.toLowerCase().includes(keyword) ||
          product.sku.toLowerCase().includes(keyword)
        );
      }
      if (openCategory === null || openCategory === ALL_CATEGORY) return true;
      return product.category === openCategory;
    });
  }, [products, keyword, openCategory]);

  function scrollToCart() {
    document.getElementById('keranjang')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div
      className={`grid grid-cols-1 gap-5 lg:grid-cols-12 ${cart.length > 0 ? 'pb-20 lg:pb-0' : ''}`}
    >
      <section className="space-y-4 lg:col-span-7">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama produk atau kode SKU..."
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
        />

        {keyword ? (
          <>
            <p className="text-xs font-semibold text-slate-500">
              Hasil pencarian ({visibleProducts.filter((p) => p.isActive).length})
            </p>
            <ProductList
              products={visibleProducts}
              cartQty={cartQty}
              onSelectProduct={onSelectProduct}
            />
          </>
        ) : openCategory === null ? (
          <CategoryFolders
            categories={categories}
            totalCount={activeCount}
            onOpen={setOpenCategory}
          />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setOpenCategory(null)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                ← Kategori
              </button>
              <p className="text-sm font-bold text-slate-900">
                <span aria-hidden="true">{categoryIcon(openCategory)} </span>
                {openCategory === ALL_CATEGORY ? 'Semua barang' : openCategory}
              </p>
            </div>
            <ProductList
              products={visibleProducts}
              cartQty={cartQty}
              onSelectProduct={onSelectProduct}
            />
          </>
        )}
      </section>

      <aside id="keranjang" className="scroll-mt-4 lg:col-span-5">
        <CartPanel
          cart={cart}
          discountType={discountType}
          onChangeDiscountType={onChangeDiscountType}
          discountValue={discountValue}
          onChangeDiscountValue={onChangeDiscountValue}
          paymentMethod={paymentMethod}
          onChangePaymentMethod={onChangePaymentMethod}
          cashReceived={cashReceived}
          onChangeCashReceived={onChangeCashReceived}
          subtotal={subtotal}
          discountAmount={discountAmount}
          totalAmount={totalAmount}
          changeAmount={changeAmount}
          onUpdateQty={onUpdateQty}
          onRemoveItem={onRemoveItem}
          onClearCart={onClearCart}
          onCheckout={onCheckout}
        />
      </aside>

      {cart.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_12px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={scrollToCart}
            className="flex w-full items-center justify-between rounded-xl bg-teal-700 px-4 py-3 text-white"
          >
            <span className="text-sm font-bold">
              🛒 {cartCount} barang · {formatRupiah(totalAmount)}
            </span>
            <span className="text-xs font-semibold">Lihat keranjang ↓</span>
          </button>
        </div>
      )}
    </div>
  );
}
