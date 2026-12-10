import { useMemo, useState } from 'react';
import { CategoryFilter } from '../components/CategoryFilter';
import { CartPanel } from '../components/CartPanel';
import { ProductGrid } from '../components/ProductGrid';
import {
  CartItem,
  DiscountType,
  PaymentMethod,
} from '../types/pos';
import { Product, ProductCategory } from '../types/product';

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
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategory>('Semua');

  const filteredProducts = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();

    return products.filter((product) => {
      const matchCategory =
        selectedCategory === 'Semua' || product.category === selectedCategory;

      if (!matchCategory) return false;
      if (!keyword) return true;

      return (
        product.name.toLowerCase().includes(keyword) ||
        product.sku.toLowerCase().includes(keyword)
      );
    });
  }, [products, searchQuery, selectedCategory]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <section className="space-y-4 lg:col-span-7">
        <CategoryFilter
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <ProductGrid
          products={filteredProducts}
          onSelectProduct={onSelectProduct}
        />
      </section>

      <aside className="lg:col-span-5">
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
    </div>
  );
}
