import { FormEvent, useEffect, useState } from 'react';
import { StoreSettings } from '../types/settings';

interface SettingsPageProps {
  settings: StoreSettings;
  onSave: (next: StoreSettings) => Promise<string | null>;
  onBack: () => void;
}

export function SettingsPage({ settings, onSave, onBack }: SettingsPageProps) {
  const [form, setForm] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Sinkronkan form saat data dari server selesai dimuat
  useEffect(() => {
    setForm(settings);
  }, [settings]);

  function update(field: keyof StoreSettings, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFeedback(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    const error = await onSave(form);
    setSaving(false);
    setFeedback(
      error
        ? { type: 'error', text: error }
        : { type: 'success', text: 'Pengaturan toko tersimpan.' }
    );
  }

  const inputClass =
    'w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Pengaturan Toko</h2>
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
        >
          Kembali ke Kasir
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Nama toko
          </label>
          <input
            type="text"
            value={form.storeName}
            maxLength={60}
            onChange={(e) => update('storeName', e.target.value)}
            placeholder="Contoh: Warung Jaya"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Alamat toko
          </label>
          <textarea
            value={form.storeAddress}
            maxLength={200}
            rows={2}
            onChange={(e) => update('storeAddress', e.target.value)}
            placeholder="Contoh: Jl. Mawar No. 5, Bekasi"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Ucapan di bagian bawah struk
          </label>
          <textarea
            value={form.receiptFooter}
            maxLength={150}
            rows={2}
            onChange={(e) => update('receiptFooter', e.target.value)}
            placeholder="Contoh: Terima kasih, datang lagi ya!"
            className={inputClass}
          />
        </div>

        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-center">
          <p className="text-[11px] font-semibold uppercase text-slate-400">Pratinjau struk</p>
          <p className="mt-1 text-sm font-extrabold uppercase text-slate-900">
            {form.storeName || 'Nama Toko'}
          </p>
          {form.storeAddress && (
            <p className="whitespace-pre-line text-xs text-slate-500">{form.storeAddress}</p>
          )}
          <p className="my-2 text-xs text-slate-400">... daftar belanja ...</p>
          {form.receiptFooter && (
            <p className="whitespace-pre-line text-xs text-slate-600">{form.receiptFooter}</p>
          )}
        </div>

        {feedback && (
          <p
            className={`rounded-lg px-3 py-2 text-xs font-medium ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {feedback.text}
          </p>
        )}

        <button
          type="submit"
          disabled={saving || !form.storeName.trim()}
          className="w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
        >
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </form>
    </div>
  );
}
