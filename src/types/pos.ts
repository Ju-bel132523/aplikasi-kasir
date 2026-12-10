export type PaymentMethod = 'Tunai' | 'QRIS' | 'Transfer Bank';
export type DiscountType = 'nominal' | 'persen';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  costPrice: number;
  qty: number;
  maxStock: number;
}

export interface TransactionRecord {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  cashReceived: number;
  changeAmount: number;
}
