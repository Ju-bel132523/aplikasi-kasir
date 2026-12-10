import { TransactionRecord } from '../types/pos';
import { formatRupiah } from '../utils/formatCurrency';

interface ReceiptModalProps {
  transaction: TransactionRecord | null;
  onClose: () => void;
}

export function ReceiptModal({ transaction, onClose }: ReceiptModalProps) {
  if (!transaction) return null;

  const formattedDate = new Date(transaction.createdAt).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-5 shadow-xl">
        <div className="border-b border-dashed border-slate-300 pb-3 text-center">
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            Transaksi Berhasil
          </span>
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            {transaction.invoiceNumber}
          </h3>
          <p className="text-xs text-slate-500">{formattedDate}</p>
        </div>

        <div className="max-h-52 space-y-2 overflow-y-auto text-sm">
          {transaction.items.map((item) => (
            <div key={item.productId} className="flex justify-between gap-2">
              <div>
                <p className="font-medium text-slate-800">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.qty} x {formatRupiah(item.price)}
                </p>
              </div>
              <p className="font-semibold text-slate-900">
                {formatRupiah(item.price * item.qty)}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 border-t border-dashed border-slate-300 pt-3 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatRupiah(transaction.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Diskon</span>
            <span>- {formatRupiah(transaction.discountAmount)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-1.5 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatRupiah(transaction.totalAmount)}</span>
          </div>
          <div className="flex justify-between text-xs text-slate-600">
            <span>Metode ({transaction.paymentMethod})</span>
            <span>{formatRupiah(transaction.cashReceived)}</span>
          </div>
          {transaction.paymentMethod === 'Tunai' && (
            <div className="flex justify-between text-sm font-semibold text-teal-800">
              <span>Kembalian</span>
              <span>{formatRupiah(transaction.changeAmount)}</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white hover:bg-teal-800"
        >
          Selesai & Transaksi Baru
        </button>
      </div>
    </div>
  );
}
