import { useEffect, useState } from 'react';
import { ReceiptModal } from './components/ReceiptModal';
import { usePosState } from './hooks/usePosState';
import { PosPage } from './pages/PosPage';
import { ProductsPage } from './pages/ProductsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { createProduct, fetchProducts, submitCheckout } from './services/posApi';
import { Product } from './types/product';

type ActiveTab = 'kasir' | 'produk' | 'riwayat';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('kasir');

  const {
    products,
    setProducts,
    cart,
    discountType,
    setDiscountType,
    discountValue,
    setDiscountValue,
    paymentMethod,
    setPaymentMethod,
    cashReceived,
    setCashReceived,
    subtotal,
    discountAmount,
    totalAmount,
    changeAmount,
    transactions,
    lastReceipt,
    setLastReceipt,
    addToCart,
    updateItemQty,
    removeFromCart,
    clearCart,
    checkout,
  } = usePosState();

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((remoteProducts) => {
        if (active && remoteProducts.length > 0) {
          setProducts(remoteProducts);
        }
      })
      .catch((err) => {
        console.error(err);
      });

    return () => {
      active = false;
    };
  }, [setProducts]);

  async function handleAddProduct(newProduct: Omit<Product, 'id'>) {
    const created: Product = {
      ...newProduct,
      id: `prd-${Date.now()}`,
    };

    setProducts((prev) => [created, ...prev]);

    try {
      await createProduct(created);
    } catch (err) {
      console.error(err);
    }
  }

  function handleAdjustStock(productId: string, delta: number) {
    setProducts((prev) =>
      prev.map((prod) =>
        prod.id === productId
          ? { ...prod, stock: Math.max(0, prod.stock + delta) }
          : prod
      )
    );
  }

  async function handleCheckoutWithSync(): Promise<{ ok: boolean; message: string }> {
    const result = checkout();
    if (!result.ok) {
      return result;
    }

    try {
      await submitCheckout({
        items: cart,
        subtotal,
        discountType,
        discountValue,
        discountAmount,
        totalAmount,
        paymentMethod,
        cashReceived,
        changeAmount,
      });

      const updatedProducts = await fetchProducts();
      if (updatedProducts.length > 0) {
        setProducts(updatedProducts);
      }
    } catch (err) {
      console.error(err);
    }

    return result;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-slate-900">
              KasirKu POS
            </h1>
            <p className="text-[11px] text-slate-500">
              Aplikasi Kasir Ritel & UMKM
            </p>
          </div>

          <nav className="flex gap-1.5 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('kasir')}
              className={`rounded-lg px-3 py-1.5 transition ${
                activeTab === 'kasir'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Kasir
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('produk')}
              className={`rounded-lg px-3 py-1.5 transition ${
                activeTab === 'produk'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Produk
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('riwayat')}
              className={`rounded-lg px-3 py-1.5 transition ${
                activeTab === 'riwayat'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Riwayat
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5">
        {activeTab === 'kasir' && (
          <PosPage
            products={products}
            cart={cart}
            discountType={discountType}
            onChangeDiscountType={setDiscountType}
            discountValue={discountValue}
            onChangeDiscountValue={setDiscountValue}
            paymentMethod={paymentMethod}
            onChangePaymentMethod={setPaymentMethod}
            cashReceived={cashReceived}
            onChangeCashReceived={setCashReceived}
            subtotal={subtotal}
            discountAmount={discountAmount}
            totalAmount={totalAmount}
            changeAmount={changeAmount}
            onSelectProduct={addToCart}
            onUpdateQty={updateItemQty}
            onRemoveItem={removeFromCart}
            onClearCart={clearCart}
            onCheckout={handleCheckoutWithSync}
          />
        )}

        {activeTab === 'produk' && (
          <ProductsPage
            products={products}
            onAddProduct={handleAddProduct}
            onAdjustStock={handleAdjustStock}
          />
        )}

        {activeTab === 'riwayat' && (
          <TransactionsPage
            transactions={transactions}
            onSelectTransaction={setLastReceipt}
          />
        )}
      </main>

      <ReceiptModal
        transaction={lastReceipt}
        onClose={() => setLastReceipt(null)}
      />
    </div>
  );
}

export default App;
