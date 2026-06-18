import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  onRowClick?: (row: T) => void;
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
  meta?: { total: number; page: number; limit: number; totalPages: number };
  onPageChange?: (page: number) => void;
}

function SkeletonRow({ cols }: { cols: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3.5">
          <div className={`h-3 bg-gray-100 rounded-full animate-pulse ${i === 0 ? 'w-32' : 'w-20'}`} />
        </td>
      ))}
    </tr>
  );
}

export default function DataTable<T>({
  columns, data, loading, onRowClick, keyExtractor,
  emptyMessage = 'Tidak ada data', meta, onPageChange,
}: DataTableProps<T>) {
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: 'linear-gradient(90deg, #061922 0%, #006766 100%)' }}>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-left text-[11px] font-bold text-white/70 uppercase tracking-wider ${col.className || ''}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} cols={columns.length} />)
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-ckb-teal-pale border border-ckb-teal/10 flex items-center justify-center">
                      <span className="text-3xl">📦</span>
                    </div>
                    <p className="font-semibold text-gray-400 text-sm">{emptyMessage}</p>
                    <p className="text-gray-300 text-xs">Klik "Tambah" untuk menambahkan data baru</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr
                  key={keyExtractor(row)}
                  onClick={() => onRowClick?.(row)}
                  className={`transition-colors duration-100 ${onRowClick ? 'cursor-pointer' : ''} ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'
                  } hover:bg-ckb-teal-pale`}
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-3 text-gray-700 ${col.className || ''}`}>
                      {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? '-')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {meta && meta.totalPages > 0 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50/50">
          <p className="text-xs text-gray-400">
            Menampilkan{' '}
            <span className="font-semibold text-ckb-dark">{((meta.page - 1) * meta.limit) + 1}–{Math.min(meta.page * meta.limit, meta.total)}</span>
            {' '}dari{' '}
            <span className="font-semibold text-ckb-dark">{meta.total}</span> data
          </p>
          {meta.totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onPageChange?.(meta.page - 1)}
                disabled={meta.page <= 1}
                className="p-1.5 rounded-lg border border-gray-200 hover:bg-ckb-teal-pale hover:border-ckb-teal/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => onPageChange?.(page)}
                  className={`w-7 h-7 rounded-lg text-xs font-semibold transition-all ${
                    page === meta.page
                      ? 'text-white shadow-teal-sm'
                      : 'border border-gray-200 hover:bg-ckb-teal-pale hover:border-ckb-teal/30 text-gray-500'
                  }`}
                  style={page === meta.page ? { background: 'linear-gradient(135deg,#006766,#007F7E)' } : {}}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => onPageChange?.(meta.page + 1)}
                disabled={meta.page >= meta.totalPages}
                className="p-1.5 rounded-lg border border-gray-200 hover:bg-ckb-teal-pale hover:border-ckb-teal/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
