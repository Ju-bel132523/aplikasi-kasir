import { ALL_CATEGORY, CategorySummary, categoryIcon } from '../utils/categories';

interface CategoryFoldersProps {
  categories: CategorySummary[];
  totalCount: number;
  onOpen: (category: string) => void;
}

export function CategoryFolders({
  categories,
  totalCount,
  onOpen,
}: CategoryFoldersProps) {
  if (totalCount === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        Belum ada produk. Tambahkan produk dulu di tab Produk.
      </div>
    );
  }

  const tileClass =
    'flex flex-col items-center justify-center gap-1 rounded-2xl border border-slate-200 bg-white px-3 py-5 text-center shadow-sm transition active:scale-[0.97] hover:border-teal-600';

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {categories.map((category) => (
        <button
          key={category.name}
          type="button"
          onClick={() => onOpen(category.name)}
          className={tileClass}
        >
          <span className="text-4xl" aria-hidden="true">
            {categoryIcon(category.name)}
          </span>
          <span className="text-sm font-bold text-slate-900">{category.name}</span>
          <span className="text-xs text-slate-500">{category.count} barang</span>
        </button>
      ))}

      <button
        type="button"
        onClick={() => onOpen(ALL_CATEGORY)}
        className={`${tileClass} col-span-2 sm:col-span-3`}
      >
        <span className="text-3xl" aria-hidden="true">
          {categoryIcon(ALL_CATEGORY)}
        </span>
        <span className="text-sm font-bold text-slate-900">Semua barang</span>
        <span className="text-xs text-slate-500">{totalCount} barang</span>
      </button>
    </div>
  );
}
