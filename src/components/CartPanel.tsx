import { useState } from 'react';
import { CartItem, DiscountType, PaymentMethod } from '../types/pos';
import { formatRupiah } from '../utils/formatCurrency';

const PAYMENT_METHODS: PaymentMethod[] = ['Tunai', 'QRIS', 'Transfer Bank'];
const QUICK_CASH = [20000, 50000, 100000];

interface CartPanelProps {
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
  onUpdateQty: (productId: string, nextQty: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onCheckout: () => Promise<{ ok: boolean; message: string }>;
}

export function CartPanel({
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
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCheckout,
}: CartPanelProps) {
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const [processing, setProcessing] = useState(false);

  const isCashShort = paymentMethod === 'Tunai' && cashReceived < totalAmount;

  async function handleProcessPayment() {
    if (processing) return;
    setProcessing(true);
    try {
      const result = await onCheckout();
      if (!result.ok) {
        setFeedback({ type: 'error', text: result.message });
        return;
      }
      setFeedback({ type: 'success', text: result.message });
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Keranjang Belanja</h2>
          <p className="text-xs text-slate-500">{cart.length} jenis barang</p>
        </div>

        {cart.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              onClearCart();
            }}
            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            Kosongkan
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="rounded-xl bg-slate-50 py-8 text-center text-sm text-slate-500">
          Belum ada produk di keranjang. Ketuk kartu produk untuk menambah.
        </div>
      ) : (
        <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
          {cart.map((item) => (
            <div
              key={item.productId}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {item.name}
                </p>
                <p className="text-xs text-slate-500">
                  {formatRupiah(item.price)} x {item.qty} ={' '}
                  <span className="font-semibold text-slate-700">
                    {formatRupiah(item.price * item.qty)}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.productId, item.qty - 1)}
                  className="h-8 w-8 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 active:bg-slate-100"
                >
                  -
                </button>
                <span className="w-6 text-center text-sm font-semibold text-slate-900">
                  {item.qty}
                </span>
                <button
                  type="button"
                  disabled={item.qty >= item.maxStock}
                  onClick={() => onUpdateQty(item.productId, item.qty + 1)}
                  className="h-8 w-8 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 disabled:opacity-40 active:bg-slate-100"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.productId)}
                  className="ml-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Diskon */}
      <div className="space-y-2 border-t border-slate-100 pt-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700">Diskon</span>
          <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onChangeDiscountType('nominal')}
              className={`rounded-md px-2.5 py-1 ${
                discountType === 'nominal'
                  ? 'bg-white text-teal-800 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Rp
            </button>
            <button
              type="button"
              onClick={() => onChangeDiscountType('persen')}
              className={`rounded-md px-2.5 py-1 ${
                discountType === 'persen'
                  ? 'bg-white text-teal-800 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              %
            </button>
          </div>
        </div>

        <input
          type="number"
          min={0}
          value={discountValue === 0 ? '' : discountValue}
          onChange={(e) => onChangeDiscountValue(Math.max(0, Number(e.target.value)))}
          placeholder={discountType === 'persen' ? 'Contoh: 10 (10%)' : 'Nominal diskon (Rp)'}
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
        />
      </div>

      {/* Metode Pembayaran */}
      <div className="space-y-2 border-t border-slate-100 pt-3">
        <span className="block text-xs font-semibold text-slate-700">
          Metode Pembayaran
        </span>
        <div className="grid grid-cols-3 gap-2">
          {PAYMENT_METHODS.map((method) => {
            const active = paymentMethod === method;
            return (
              <button
                key={method}
                type="button"
                onClick={() => onChangePaymentMethod(method)}
                className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {method}
              </button>
            );
          })}
        </div>

        {paymentMethod === 'Tunai' && (
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-medium text-slate-600">
              Uang Diterima
            </label>
            <input
              type="number"
              min={0}
              value={cashReceived === 0 ? '' : cashReceived}
              onChange={(e) => onChangeCashReceived(Math.max(0, Number(e.target.value)))}
              placeholder="Masukkan nominal uang tunai"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onChangeCashReceived(totalAmount)}
                className="rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800"
              >
                Uang Pas
              </button>
              {QUICK_CASH.map((nominal) => (
                <button
                  key={nominal}
                  type="button"
                  onClick={() => onChangeCashReceived(nominal)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
                >
                  {formatRupiah(nominal)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Ringkasan Angka */}
      <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span>{formatRupiah(subtotal)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Diskon</span>
          <span>- {formatRupiah(discountAmount)}</span>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-1.5 text-base font-bold text-slate-900">
          <span>Total Bayar</span>
          <span className="text-teal-800">{formatRupiah(totalAmount)}</span>
        </div>
        {paymentMethod === 'Tunai' && (
          <div className="flex justify-between pt-1 text-sm font-semibold text-slate-800">
            <span>Kembalian</span>
            <span>{formatRupiah(changeAmount)}</span>
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-semibold ${
            feedback.type === 'error'
              ? 'bg-rose-50 text-rose-700'
              : 'bg-emerald-50 text-emerald-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <button
        type="button"
        disabled={cart.length === 0 || isCashShort || processing}
        onClick={handleProcessPayment}
        className="w-full rounded-xl bg-teal-700 py-3.5 text-sm font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {processing ? 'Memproses...' : 'Proses Pembayaran'}
      </button>
    </div>
  );
}
