import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { conferenceAPI, categoryAPI } from '../../services/api';
import { Search, Filter, Calendar, SlidersHorizontal } from 'lucide-react';
import { formatDate, formatCurrency, truncate, statusLabels } from '../../utils';
import SkeletonCard from '../../components/common/SkeletonCard';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import { useDebounce } from '../../hooks/useDebounce';
import './ConferenceList.css';

export default function ConferenceList() {
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(params.get('search') || '');
  const dSearch = useDebounce(search, 500);

  const filters = {
    search: dSearch || undefined,
    category: params.get('category') || undefined,
    is_free: params.get('is_free') || undefined,
    status: params.get('status') || 'published',
    page, limit: 9,
  };

  const { data, isLoading } = useQuery({
    queryKey: ['conferences', filters],
    queryFn: () => conferenceAPI.getAll(filters).then((r) => r.data),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryAPI.getAll().then((r) => r.data.data),
  });

  const setFilter = (key, val) => {
    const p = new URLSearchParams(params);
    if (val) p.set(key, val); else p.delete(key);
    setParams(p); setPage(1);
  };

  return (
    <div className="conference-list-page section py-8">
      <div className="mb-8">
        <h1 className="page-title mb-1">Danh sách Hội thảo</h1>
        <p className="text-gray-500 text-sm">Khám phá và đăng ký hội thảo phù hợp với bạn</p>
      </div>

      {/* Filters */}
      <div className="conference-list-page__filters card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm hội thảo..." className="input pl-10" />
          </div>
          <select className="input w-auto min-w-[140px]" value={params.get('category') || ''}
            onChange={(e) => setFilter('category', e.target.value)}>
            <option value="">Tất cả chủ đề</option>
            {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="input w-auto" value={params.get('is_free') || ''}
            onChange={(e) => setFilter('is_free', e.target.value)}>
            <option value="">Tất cả loại</option>
            <option value="true">Miễn phí</option>
            <option value="false">Có phí</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(9)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : data?.data?.length === 0 ? (
        <EmptyState icon={Calendar} title="Không tìm thấy hội thảo"
          description="Thử thay đổi bộ lọc để tìm hội thảo phù hợp"
          action={<button onClick={() => { setSearch(''); setParams({}); }} className="btn-secondary">Xóa bộ lọc</button>} />
      ) : (
        <>
          <p className="conference-list-page__result-count text-sm text-gray-500 mb-4">
            Hiển thị {data?.data?.length || 0} / {data?.pagination?.total || 0} kết quả
          </p>
          <div className="conference-list-page__grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.data?.map((conf) => <ConferenceCard key={conf.id} conf={conf} />)}
          </div>
          <Pagination page={page} totalPages={data?.pagination?.totalPages || 1} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function ConferenceCard({ conf }) {
  return (
    <Link to={`/conferences/${conf.slug}`} className="conference-list-page__card card-hover overflow-hidden group">
      <div className="h-48 bg-gradient-to-br from-primary-100 to-primary-50 relative overflow-hidden">
        {conf.banner_url
          ? <img src={conf.banner_url} alt={conf.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center"><Calendar size={48} className="text-primary-200" /></div>
        }
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent h-20" />
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge status={conf.status} label={statusLabels[conf.status]} />
        </div>
        {conf.is_free && <div className="absolute top-3 right-3"><Badge status="free" label="Miễn phí" /></div>}
      </div>
      <div className="p-5">
        <p className="text-xs text-primary-500 font-semibold mb-1">{conf.category?.name}</p>
        <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
          {conf.title}
        </h3>
        <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
          <span className="flex items-center gap-1">
            <Calendar size={12} /> {formatDate(conf.start_date, 'dd MMM yyyy')}
          </span>
          {conf.organizer && (
            <span className="truncate">bởi {conf.organizer.full_name}</span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-primary-600">
            {conf.is_free ? 'Miễn phí' : formatCurrency(conf.ticketTypes?.[0]?.price || 0)}
          </span>
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Filter size={11} /> {conf.platform?.toUpperCase()}
          </span>
        </div>
      </div>
    </Link>
  );
}
