import { PaymentMethod, TransactionRecord } from '../types/pos';

const PAYMENT_METHODS: PaymentMethod[] = ['Tunai', 'QRIS', 'Transfer Bank'];

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

// Kunci tanggal lokal (YYYY-MM-DD) dari objek Date.
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

// Geser kunci tanggal sebanyak `days` hari (boleh negatif).
export function shiftDateKey(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return toDateKey(new Date(y, m - 1, d + days, 12));
}

export function formatDateKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export interface DailyReport {
  transactions: TransactionRecord[];
  omzet: number;
  grossProfit: number;
  discountTotal: number;
  itemsSold: number;
  byPayment: { method: PaymentMethod; count: number; total: number }[];
  topProducts: { productId: string; name: string; qty: number; revenue: number }[];
}

export function buildDailyReport(
  transactions: TransactionRecord[],
  dateKey: string
): DailyReport {
  const day = transactions.filter(
    (trx) => toDateKey(new Date(trx.createdAt)) === dateKey
  );

  let omzet = 0;
  let grossProfit = 0;
  let discountTotal = 0;
  let itemsSold = 0;
  const products = new Map<
    string,
    { productId: string; name: string; qty: number; revenue: number }
  >();

  for (const trx of day) {
    omzet += trx.totalAmount;
    discountTotal += trx.discountAmount;

    let margin = 0;
    for (const item of trx.items) {
      margin += (item.price - item.costPrice) * item.qty;
      itemsSold += item.qty;

      const entry = products.get(item.productId) ?? {
        productId: item.productId,
        name: item.name,
        qty: 0,
        revenue: 0,
      };
      entry.qty += item.qty;
      entry.revenue += item.price * item.qty;
      products.set(item.productId, entry);
    }
    grossProfit += margin - trx.discountAmount;
  }

  const byPayment = PAYMENT_METHODS.map((method) => {
    const list = day.filter((trx) => trx.paymentMethod === method);
    return {
      method,
      count: list.length,
      total: list.reduce((sum, trx) => sum + trx.totalAmount, 0),
    };
  });

  const topProducts = [...products.values()]
    .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
    .slice(0, 5);

  return { transactions: day, omzet, grossProfit, discountTotal, itemsSold, byPayment, topProducts };
}
