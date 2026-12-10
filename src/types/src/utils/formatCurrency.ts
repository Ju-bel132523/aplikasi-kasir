export function formatRupiah(amount: number): string {
  const safeValue = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp ${safeValue.toLocaleString('id-ID')}`;
}
