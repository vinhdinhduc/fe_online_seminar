import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1);
  return (
    <div className="flex items-center justify-center gap-1 mt-6">
      <button onClick={() => onChange(page - 1)} disabled={page === 1}
        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-40 transition-colors">
        <ChevronLeft size={16} />
      </button>
      {pages.map((p) => (
        <button key={p} onClick={() => onChange(p)}
          className={clsx('w-9 h-9 rounded-lg text-sm font-medium transition-colors',
            p === page ? 'bg-primary-500 text-white' : 'hover:bg-gray-100 text-gray-700')}>
          {p}
        </button>
      ))}
      {totalPages > 7 && <span className="px-2 text-gray-400">...</span>}
      <button onClick={() => onChange(page + 1)} disabled={page === totalPages}
        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-40 transition-colors">
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
