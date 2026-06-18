import { Plus, Search, RefreshCw } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onAdd?: () => void;
  addLabel?: string;
  search?: string;
  onSearch?: (v: string) => void;
  onRefresh?: () => void;
  extra?: React.ReactNode;
}

export default function PageHeader({ title, subtitle, onAdd, addLabel = 'Tambah', search, onSearch, onRefresh, extra }: PageHeaderProps) {
  return (
    <div className="mb-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-1 h-5 bg-ckb-teal rounded-full" />
            <h1 className="text-lg font-black text-ckb-dark">{title}</h1>
          </div>
          {subtitle && <p className="text-sm text-gray-400 ml-3.5 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {extra}
          {onRefresh && (
            <button onClick={onRefresh} className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-ckb-teal-pale hover:border-ckb-teal/30 transition-colors text-gray-400 hover:text-ckb-teal">
              <RefreshCw size={15} />
            </button>
          )}
          {onAdd && (
            <button onClick={onAdd} className="btn-primary">
              <Plus size={15} /> {addLabel}
            </button>
          )}
        </div>
      </div>
      {onSearch !== undefined && (
        <div className="relative max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari data..."
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="input pl-9"
          />
        </div>
      )}
    </div>
  );
}
