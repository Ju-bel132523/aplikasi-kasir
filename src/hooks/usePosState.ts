import { useMemo, useState } from 'react';
import { DUMMY_PRODUCTS } from '../data/dummyProducts';
import {
  CartItem,
  DiscountType,
  PaymentMethod,
  TransactionRecord,
} from '../types/pos';
import { Product } from '../types/product';
import {
  calculateChangeAmount,
  calculateDiscountAmount,
  calculateSubtotal,
  calculateTotalAmount,
} from '../utils/posCalculations';

export function usePosState() {
  const [products, setProducts] = useState<Product[]>(DUMMY_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discountType, setDiscountType] = useState<DiscountType>('nominal');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Tunai');
  const [cashReceived, setCashReceived] = useState<number>(0);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [lastReceipt, setLastReceipt] = useState<TransactionRecord | null>(null);

  const subtotal = useMemo(() => calculateSubtotal(cart), [cart]);

  const discountAmount = useMemo(
    () => calculateDiscountAmount(subtotal, discountType, discountValue),
    [subtotal, discountType, discountValue]
  );

  const totalAmount = useMemo(
    () => calculateTotalAmount(subtotal, discountAmount),
    [subtotal, discountAmount]
  );

  const changeAmount = useMemo(
    () => calculateChangeAmount(paymentMethod, totalAmount, cashReceived),
    [paymentMethod, totalAmount, cashReceived]
  );

  function addToCart(product: Product) {
    if (!product.isActive || product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (!existing) {
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            price: product.sellPrice,
            costPrice: product.costPrice,
            qty: 1,
            maxStock: product.stock,
          },
        ];
      }

      if (existing.qty >= existing.maxStock) return prev;

      return prev.map((item) =>
        item.productId === product.id ? { ...item, qty: item.qty + 1 } : item
      );
    });
  }

  function updateItemQty(productId: string, nextQty: number) {
    if (nextQty <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, qty: Math.min(nextQty, item.maxStock) }
          : item
      )
    );
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }

  function clearCart() {
    setCart([]);
    setDiscountValue(0);
    setCashReceived(0);
  }

  function checkout(): { ok: boolean; message: string } {
    if (cart.length === 0) {
      return { ok: false, message: 'Keranjang masih kosong.' };
    }

    if (paymentMethod === 'Tunai' && cashReceived < totalAmount) {
      return { ok: false, message: 'Uang diterima kurang dari total bayar.' };
    }

    setProducts((prevProducts) =>
      prevProducts.map((prod) => {
        const boughtItem = cart.find((item) => item.productId === prod.id);
        if (!boughtItem) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - boughtItem.qty),
        };
      })
    );

    const newTransaction: TransactionRecord = {
      id: `trx-${Date.now()}`,
      invoiceNumber: `INV-${String(transactions.length + 1).padStart(4, '0')}`,
      createdAt: new Date().toISOString(),
      items: cart,
      subtotal,
      discountAmount,
      totalAmount,
      paymentMethod,
      cashReceived: paymentMethod === 'Tunai' ? cashReceived : totalAmount,
      changeAmount,
    };

    setTransactions((prev) => [newTransaction, ...prev]);
    setLastReceipt(newTransaction);
    clearCart();

    return { ok: true, message: 'Transaksi berhasil diproses.' };
  }

  return {
    products,
    setProducts,
    cart,
    discountType,
    setDiscountType,
    discountValue,
    setDiscountValue,
    paymentMethod,
    setPaymentMethod,
    cashReceived,
    setCashReceived,
    subtotal,
    discountAmount,
    totalAmount,
    changeAmount,
    transactions,
    lastReceipt,
    setLastReceipt,
    addToCart,
    updateItemQty,
    removeFromCart,
    clearCart,
    checkout,
  };
}
