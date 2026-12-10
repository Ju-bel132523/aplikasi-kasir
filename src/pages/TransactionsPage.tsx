import { useMemo } from 'react';
import { TransactionRecord } from '../types/pos';
import { formatRupiah } from '../utils/formatCurrency';

interface TransactionsPageProps {
  transactions: TransactionRecord[];
  onSelectTransaction: (transaction: TransactionRecord) => void;
}

export function TransactionsPage({
  transactions,
  onSelectTransaction,
}: TransactionsPageProps) {
  const summary = useMemo(() => {
    const totalOmzet = transactions.reduce(
      (sum, trx) => sum + trx.totalAmount,
      0
    );

    const grossProfit = transactions.reduce((sum, trx) => {
      const itemsGrossMargin = trx.items.reduce(
        (itemSum, item) => itemSum + (item.price - item.costPrice) * item.qty,
        0
      );
      return sum + (itemsGrossMargin - trx.discountAmount);
    }, 0);

    return {
      totalOmzet,
      transactionCount: transactions.length,
      grossProfit,
    };
  }, [transactions]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Omzet</p>
          <p className="mt-1 text-lg font-bold text-teal-800">
            {formatRupiah(summary.totalOmzet)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Jumlah Transaksi</p>
          <p className="mt-1 text-lg font-bold text-slate-900">
            {summary.transactionCount} Transaksi
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Estimasi Laba Kotor
          </p>
          <p className="mt-1 text-lg font-bold text-emerald-700">
            {formatRupiah(summary.grossProfit)}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        <h2 className="text-base font-bold text-slate-900">Riwayat Transaksi</h2>

        {transactions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada transaksi tercatat. Selesaikan pembayaran di halaman Kasir.
          </div>
        ) : (
          transactions.map((trx) => {
            const timeLabel = new Date(trx.createdAt).toLocaleTimeString(
              'id-ID',
              {
                hour: '2-digit',
                minute: '2-digit',
              }
            );
            const totalQty = trx.items.reduce((sum, item) => sum + item.qty, 0);

            return (
              <button
                key={trx.id}
                type="button"
                onClick={() => onSelectTransaction(trx)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-teal-600"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {trx.invoiceNumber}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                      {trx.paymentMethod}
                    </span>
                    <span className="text-xs text-slate-400">{timeLabel}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {totalQty} item terjual • Ketuk untuk lihat struk
                  </p>
                </div>

                <p className="text-sm font-bold text-teal-800">
                  {formatRupiah(trx.totalAmount)}
                </p>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
