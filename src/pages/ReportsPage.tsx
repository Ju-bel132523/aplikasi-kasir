import { useMemo, useState } from 'react';
import { TransactionRecord } from '../types/pos';
import { formatRupiah } from '../utils/formatCurrency';
import {
  buildDailyReport,
  formatDateKey,
  shiftDateKey,
  todayKey,
} from '../utils/reports';

interface ReportsPageProps {
  transactions: TransactionRecord[];
  onSelectTransaction: (transaction: TransactionRecord) => void;
  onBack: () => void;
}

// Server mengirim paling banyak 500 transaksi terakhir.
const TRANSACTION_LIMIT = 500;

export function ReportsPage({
  transactions,
  onSelectTransaction,
  onBack,
}: ReportsPageProps) {
  const today = todayKey();
  const [dateKey, setDateKey] = useState(today);

  const report = useMemo(
    () => buildDailyReport(transactions, dateKey),
    [transactions, dateKey]
  );

  const isToday = dateKey === today;
  const navButton =
    'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Laporan Harian</h2>
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
        >
          Kembali ke Kasir
        </button>
      </div>

      <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Hari sebelumnya"
            onClick={() => setDateKey(shiftDateKey(dateKey, -1))}
            className={navButton}
          >
            ‹
          </button>
          <input
            type="date"
            value={dateKey}
            max={today}
            onChange={(e) => e.target.value && setDateKey(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-center text-sm focus:border-teal-600 focus:outline-none"
          />
          <button
            type="button"
            aria-label="Hari berikutnya"
            disabled={isToday}
            onClick={() => setDateKey(shiftDateKey(dateKey, 1))}
            className={navButton}
          >
            ›
          </button>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-slate-600">{formatDateKey(dateKey)}</p>
          {!isToday && (
            <button
              type="button"
              onClick={() => setDateKey(today)}
              className="text-xs font-semibold text-teal-700"
            >
              Ke hari ini
            </button>
          )}
        </div>
      </div>

      {report.transactions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada transaksi di tanggal ini.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Omzet</p>
              <p className="mt-1 text-lg font-bold text-teal-800">
                {formatRupiah(report.omzet)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Laba kotor</p>
              <p className="mt-1 text-lg font-bold text-teal-800">
                {formatRupiah(report.grossProfit)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Transaksi</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {report.transactions.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Barang terjual</p>
              <p className="mt-1 text-lg font-bold text-slate-900">{report.itemsSold}</p>
            </div>
          </div>

          {report.discountTotal > 0 && (
            <p className="text-xs text-slate-500">
              Total diskon hari ini {formatRupiah(report.discountTotal)} (sudah dikurangkan
              dari laba).
            </p>
          )}

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Per metode bayar</h3>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {report.byPayment.map((row) => (
                <div
                  key={row.method}
                  className="flex items-center justify-between px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{row.method}</p>
                    <p className="text-xs text-slate-500">{row.count} transaksi</p>
                  </div>
                  <p className="font-bold text-slate-900">{formatRupiah(row.total)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Barang terlaris</h3>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {report.topProducts.map((product, index) => (
                <div
                  key={product.productId}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-slate-500">{product.qty} terjual</p>
                    </div>
                  </div>
                  <p className="shrink-0 font-bold text-teal-800">
                    {formatRupiah(product.revenue)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Daftar transaksi</h3>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {report.transactions.map((trx) => (
                <button
                  key={trx.id}
                  type="button"
                  onClick={() => onSelectTransaction(trx)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {trx.invoiceNumber}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(trx.createdAt).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      · {trx.paymentMethod}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-teal-800">
                    {formatRupiah(trx.totalAmount)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {transactions.length >= TRANSACTION_LIMIT && (
        <p className="text-xs text-slate-400">
          Laporan hanya mencakup {TRANSACTION_LIMIT} transaksi terakhir.
        </p>
      )}
    </div>
  );
}
