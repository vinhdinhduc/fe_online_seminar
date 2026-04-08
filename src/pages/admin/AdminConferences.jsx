import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { conferenceAPI } from '../../services/api';
import { Link } from 'react-router-dom';
import { Calendar, ExternalLink } from 'lucide-react';
import { formatDate, statusLabels } from '../../utils';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import './AdminConferences.css';

export default function AdminConferences() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-conferences', page, status],
    queryFn: () => conferenceAPI.getAll({ page, limit: 15, status: status || undefined }).then((r) => r.data),
  });

  return (
    <div className="admin-conferences-page space-y-5">
      <h1 className="page-title">Tất cả hội thảo</h1>
      <div className="card p-4 flex gap-3">
        <select className="input w-48" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="table-header text-left px-6 py-3">Hội thảo</th>
                <th className="table-header text-left px-4 py-3">Ban tổ chức</th>
                <th className="table-header text-left px-4 py-3">Ngày</th>
                <th className="table-header text-left px-4 py-3">Trạng thái</th>
                <th className="table-header px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading
                ? [...Array(6)].map((_, i) => <tr key={i}><td colSpan={5} className="px-6 py-3"><div className="skeleton h-8 rounded" /></td></tr>)
                : data?.data?.map((conf) => (
                  <tr key={conf.id} className="table-row">
                    <td className="px-6 py-3">
                      <p className="text-sm font-medium text-gray-800 max-w-xs truncate">{conf.title}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{conf.organizer?.full_name}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(conf.start_date)}</td>
                    <td className="px-4 py-3"><Badge status={conf.status} label={statusLabels[conf.status]} /></td>
                    <td className="px-6 py-3 text-center">
                      <Link to={`/conferences/${conf.slug}`} target="_blank"
                        className="p-1.5 rounded-lg hover:bg-gray-100 inline-flex text-gray-500">
                        <ExternalLink size={15} />
                      </Link>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
        {data?.pagination && (
          <div className="px-6 py-4 border-t border-gray-100">
            <Pagination page={page} totalPages={data.pagination.totalPages} onChange={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}
