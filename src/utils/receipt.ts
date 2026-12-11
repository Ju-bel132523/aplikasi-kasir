import { TransactionRecord } from '../types/pos';
import { StoreSettings } from '../types/settings';
import { formatRupiah } from './formatCurrency';

export function formatReceiptDate(createdAt: string): string {
  return new Date(createdAt).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

// Struk dalam bentuk teks biasa (untuk WhatsApp / bagikan / salin).
export function buildReceiptText(
  transaction: TransactionRecord,
  settings: StoreSettings
): string {
  const line = '------------------------';
  const lines: string[] = [];

  lines.push(`*${settings.storeName}*`);
  if (settings.storeAddress) lines.push(settings.storeAddress);
  lines.push(line);
  lines.push(`No: ${transaction.invoiceNumber}`);
  lines.push(`Tanggal: ${formatReceiptDate(transaction.createdAt)}`);
  lines.push(`Metode: ${transaction.paymentMethod}`);
  lines.push(line);

  for (const item of transaction.items) {
    lines.push(item.name);
    lines.push(
      `  ${item.qty} x ${formatRupiah(item.price)} = ${formatRupiah(item.price * item.qty)}`
    );
  }

  lines.push(line);
  lines.push(`Subtotal: ${formatRupiah(transaction.subtotal)}`);
  if (transaction.discountAmount > 0) {
    lines.push(`Diskon: -${formatRupiah(transaction.discountAmount)}`);
  }
  lines.push(`*Total: ${formatRupiah(transaction.totalAmount)}*`);
  if (transaction.paymentMethod === 'Tunai') {
    lines.push(`Tunai: ${formatRupiah(transaction.cashReceived)}`);
    lines.push(`Kembalian: ${formatRupiah(transaction.changeAmount)}`);
  }

  if (settings.receiptFooter) {
    lines.push(line);
    lines.push(settings.receiptFooter);
  }

  return lines.join('\n');
}

// Ubah 08xx / +62xx / 62xx / 8xx menjadi format internasional 62xx.
// Mengembalikan null kalau nomor kosong atau tidak masuk akal.
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, '');
  if (!digits) return null;

  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith('8')) digits = `62${digits}`;

  if (!digits.startsWith('62')) return null;
  if (digits.length < 10 || digits.length > 15) return null;
  return digits;
}

export function buildWhatsAppUrl(phone: string | null, text: string): string {
  const target = phone ?? '';
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}
