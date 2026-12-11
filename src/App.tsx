import { useCallback, useEffect, useState } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { ReceiptModal } from './components/ReceiptModal';
import { usePosState } from './hooks/usePosState';
import { PosPage } from './pages/PosPage';
import { ProductsPage } from './pages/ProductsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import {
  AuthError,
  createProduct,
  deleteProduct,
  fetchProducts,
  fetchTransactions,
  hasSession,
  logout,
  submitCheckout,
  updateProduct,
} from './services/posApi';
import { Product } from './types/product';

type ActiveTab = 'kasir' | 'produk' | 'riwayat';

const TABS: ActiveTab[] = ['kasir', 'produk', 'riwayat'];
const TAB_STORAGE_KEY = 'kasirku-active-tab';

function isTab(value: string): value is ActiveTab {
  return (TABS as string[]).includes(value);
}

// Tab terakhir diingat lewat URL (#riwayat) dan localStorage, supaya refresh tidak balik ke Kasir.
function readInitialTab(): ActiveTab {
  const fromHash = window.location.hash.replace('#', '');
  if (isTab(fromHash)) return fromHash;
  try {
    const saved = window.localStorage.getItem(TAB_STORAGE_KEY) ?? '';
    if (isTab(saved)) return saved;
  } catch {
    // localStorage bisa diblokir di beberapa WebView
  }
  return 'kasir';
}

function errorText(err: unknown): string {
  return err instanceof Error ? err.message : 'Terjadi kesalahan tak terduga.';
}

export function App() {
  const [activeTab, setActiveTabState] = useState<ActiveTab>(readInitialTab);

  function setActiveTab(tab: ActiveTab) {
    setActiveTabState(tab);
    try {
      window.history.replaceState(null, '', `#${tab}`);
      window.localStorage.setItem(TAB_STORAGE_KEY, tab);
    } catch {
      // abaikan kalau penyimpanan tidak tersedia
    }
  }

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
    setTransactions,
    lastReceipt,
    setLastReceipt,
    addToCart,
    updateItemQty,
    removeFromCart,
    clearCart,
    validateCheckout,
  } = usePosState();

  const [authed, setAuthed] = useState(hasSession);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      const [remoteProducts, remoteTransactions] = await Promise.all([
        fetchProducts(),
        fetchTransactions(),
      ]);
      setProducts(remoteProducts);
      setTransactions(remoteTransactions);
      setSyncMessage(null);
    } catch (err) {
      if (err instanceof AuthError) {
        setAuthed(false);
      } else {
        setSyncMessage(errorText(err));
      }
    } finally {
      setLoading(false);
    }
  }, [setProducts, setTransactions]);

  useEffect(() => {
    if (authed) loadAll();
  }, [authed, loadAll]);

  function handleError(err: unknown) {
    if (err instanceof AuthError) {
      setAuthed(false);
      return;
    }
    setSyncMessage(errorText(err));
  }

  function handleLock() {
    logout();
    setProducts([]);
    setTransactions([]);
    setSyncMessage(null);
    setAuthed(false);
  }

  async function handleAddProduct(newProduct: Omit<Product, 'id'>): Promise<boolean> {
    const created: Product = {
      ...newProduct,
      id: `prd-${Date.now()}`,
    };

    try {
      await createProduct(created);
      await loadAll();
      return true;
    } catch (err) {
      handleError(err);
      return false;
    }
  }

  async function handleAdjustStock(productId: string, delta: number) {
    setProducts((prev) =>
      prev.map((prod) =>
        prod.id === productId
          ? { ...prod, stock: Math.max(0, prod.stock + delta) }
          : prod
      )
    );

    try {
      await updateProduct(productId, { stockDelta: delta });
    } catch (err) {
      handleError(err);
      await loadAll();
    }
  }

  async function handleDeleteProduct(productId: string) {
    try {
      await deleteProduct(productId);
      setProducts((prev) => prev.filter((prod) => prod.id !== productId));
    } catch (err) {
      handleError(err);
    }
  }

  async function handleCheckoutWithSync(): Promise<{ ok: boolean; message: string }> {
    const invalidMessage = validateCheckout();
    if (invalidMessage) {
      return { ok: false, message: invalidMessage };
    }

    try {
      const transaction = await submitCheckout({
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

      setLastReceipt(transaction);
      clearCart();
      await loadAll();

      return { ok: true, message: 'Transaksi berhasil diproses.' };
    } catch (err) {
      if (err instanceof AuthError) setAuthed(false);
      return { ok: false, message: errorText(err) };
    }
  }

  if (!authed) {
    return (
      <LoginScreen
        onSuccess={() => {
          setLoading(true);
          setAuthed(true);
        }}
      />
    );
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

      {syncMessage && (
        <div className="border-b border-red-200 bg-red-50">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
            <p className="text-xs font-medium text-red-800">{syncMessage}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                loadAll();
              }}
              className="shrink-0 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white"
            >
              Muat ulang
            </button>
          </div>
        </div>
      )}

      {loading && (
        <p className="px-4 pt-4 text-center text-xs text-slate-500">
          Memuat data dari server...
        </p>
      )}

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
            onDeleteProduct={handleDeleteProduct}
          />
        )}

        {activeTab === 'riwayat' && (
          <TransactionsPage
            transactions={transactions}
            onSelectTransaction={setLastReceipt}
          />
        )}
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-8 pt-2 text-center">
        <button
          type="button"
          onClick={handleLock}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-600"
        >
          Kunci aplikasi
        </button>
      </footer>

      <ReceiptModal
        transaction={lastReceipt}
        onClose={() => setLastReceipt(null)}
      />
    </div>
  );
}

export default App;
