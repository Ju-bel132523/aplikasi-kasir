import { useEffect, useState } from 'react';
import { TransactionRecord } from '../types/pos';
import { StoreSettings } from '../types/settings';
import { formatRupiah } from '../utils/formatCurrency';
import {
  buildReceiptText,
  buildWhatsAppUrl,
  formatReceiptDate,
  normalizePhone,
} from '../utils/receipt';

interface ReceiptModalProps {
  transaction: TransactionRecord | null;
  settings: StoreSettings;
  onClose: () => void;
}

export function ReceiptModal({ transaction, settings, onClose }: ReceiptModalProps) {
  const [phone, setPhone] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // Reset isian tiap kali struk yang ditampilkan berganti
  useEffect(() => {
    setPhone('');
    setNotice(null);
  }, [transaction?.id]);

  if (!transaction) return null;

  const receiptText = buildReceiptText(transaction, settings);
  const normalizedPhone = normalizePhone(phone);
  const phoneInvalid = phone.trim() !== '' && normalizedPhone === null;
  const whatsappUrl = buildWhatsAppUrl(normalizedPhone, receiptText);

  async function handleShare() {
    if (!transaction) return;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Struk ${transaction.invoiceNumber}`,
          text: receiptText,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(receiptText);
      setNotice('Struk disalin. Tempel di aplikasi mana pun untuk mengirim.');
    } catch {
      setNotice('Perangkat ini belum mendukung bagikan atau salin struk.');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-3 sm:items-center">
      <div className="max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
        <div id="receipt-print" className="space-y-4">
          <div className="border-b border-dashed border-slate-300 pb-3 text-center">
            <h2 className="text-base font-extrabold uppercase tracking-wide text-slate-900">
              {settings.storeName}
            </h2>
            {settings.storeAddress && (
              <p className="mt-0.5 whitespace-pre-line text-xs text-slate-500">
                {settings.storeAddress}
              </p>
            )}
            <h3 className="mt-3 text-sm font-bold text-slate-900">
              {transaction.invoiceNumber}
            </h3>
            <p className="text-xs text-slate-500">
              {formatReceiptDate(transaction.createdAt)}
            </p>
          </div>

          <div className="space-y-2 text-sm">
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
            {transaction.discountAmount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Diskon</span>
                <span>- {formatRupiah(transaction.discountAmount)}</span>
              </div>
            )}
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

          {settings.receiptFooter && (
            <p className="whitespace-pre-line border-t border-dashed border-slate-300 pt-3 text-center text-xs text-slate-600">
              {settings.receiptFooter}
            </p>
          )}
        </div>

        <div className="no-print space-y-3 border-t border-slate-200 pt-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Nomor WhatsApp pelanggan (opsional)
            </label>
            <input
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08123456789"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
            {phoneInvalid && (
              <p className="mt-1 text-xs text-red-600">
                Nomor belum benar. Contoh: 08123456789
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {phoneInvalid ? (
              <span className="rounded-xl bg-emerald-600/40 py-2.5 text-center text-xs font-bold text-white">
                WhatsApp
              </span>
            ) : (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-emerald-600 py-2.5 text-center text-xs font-bold text-white hover:bg-emerald-700"
              >
                WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={handleShare}
              className="rounded-xl border border-slate-300 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Bagikan
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl border border-slate-300 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Cetak
            </button>
          </div>

          {notice && (
            <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700">
              {notice}
            </p>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white hover:bg-teal-800"
          >
            Selesai & Transaksi Baru
          </button>
        </div>
      </div>
    </div>
  );
}
