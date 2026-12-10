import { CartItem, DiscountType, PaymentMethod } from '../types/pos';

export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function calculateDiscountAmount(
  subtotal: number,
  discountType: DiscountType,
  discountValue: number
): number {
  if (subtotal <= 0 || discountValue <= 0) return 0;

  const rawDiscount =
    discountType === 'persen'
      ? (subtotal * Math.min(discountValue, 100)) / 100
      : discountValue;

  return Math.min(Math.round(rawDiscount), subtotal);
}

export function calculateTotalAmount(subtotal: number, discountAmount: number): number {
  return Math.max(0, subtotal - discountAmount);
}

export function calculateChangeAmount(
  paymentMethod: PaymentMethod,
  totalAmount: number,
  cashReceived: number
): number {
  if (paymentMethod !== 'Tunai') return 0;
  return Math.max(0, Math.round(cashReceived) - totalAmount);
}
