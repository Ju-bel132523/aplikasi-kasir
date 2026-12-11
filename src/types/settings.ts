export interface StoreSettings {
  storeName: string;
  storeAddress: string;
  receiptFooter: string;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Toko Saya',
  storeAddress: '',
  receiptFooter: 'Terima kasih sudah berbelanja!',
};
