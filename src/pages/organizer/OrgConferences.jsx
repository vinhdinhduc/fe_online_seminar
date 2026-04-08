import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { conferenceAPI } from '../../services/api';
import { Plus, Calendar, MoreHorizontal, Eye, Edit, Trash2, Send, Ban } from 'lucide-react';
import { formatDate, statusLabels } from '../../utils';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { toVietnamesePlatform } from '../../constants/display';
import './OrgConferences.css';

export default function OrgConferences() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['org-conferences', page, status, search],
    queryFn: () => conferenceAPI.getMine({ page, limit: 10, status: status || undefined, search: search || undefined }).then((r) => r.data),
  });

  const publishMutation = useMutation({
    mutationFn: (id) => conferenceAPI.publish(id),
    onSuccess: () => { toast.success('Xuất bản thành công!'); qc.invalidateQueries(['org-conferences']); },
    onError: (e) => toast.error(e.response?.data?.message || 'Lỗi xuất bản'),
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }) => conferenceAPI.cancel(id, reason),
    onSuccess: () => { toast.success('Đã hủy hội thảo'); qc.invalidateQueries(['org-conferences']); setConfirm(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => conferenceAPI.delete(id),
    onSuccess: () => { toast.success('Đã xóa hội thảo'); qc.invalidateQueries(['org-conferences']); setConfirm(null); },
    onError: (e) => toast.error(e.response?.data?.message || 'Không thể xóa'),
  });

  const conferences = data?.data || [];

  return (
    <div className="org-conferences-page space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Hội thảo của tôi</h1>
        <Link to="/organizer/conferences/new" className="btn-primary"><Plus size={18} /> Tạo mới</Link>
      </div>

      {/* Filters */}
      <div className="card p-4 flex gap-3">
        <input type="text" placeholder="Tìm kiếm..." value={search} onChange={(e) => setSearch(e.target.value)} className="input flex-1" />
        <select className="input w-44" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="divide-y divide-gray-100">
            {[...Array(5)].map((_, i) => <div key={i} className="h-16 skeleton mx-4 my-2 rounded-lg" />)}
          </div>
        ) : conferences.length === 0 ? (
          <EmptyState icon={Calendar} title="Chưa có hội thảo nào"
            description="Tạo hội thảo đầu tiên của bạn"
            action={<Link to="/organizer/conferences/new" className="btn-primary btn-sm">Tạo ngay</Link>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="table-header text-left px-6 py-3">Hội thảo</th>
                  <th className="table-header text-left px-4 py-3">Ngày</th>
                  <th className="table-header text-left px-4 py-3">Trạng thái</th>
                  <th className="table-header text-left px-4 py-3">Nền tảng</th>
                  <th className="table-header text-right px-6 py-3">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {conferences.map((conf) => (
                  <tr key={conf.id} className="table-row">
                    <td className="px-6 py-4">
                      <p className="font-medium text-sm text-gray-800 max-w-xs truncate">{conf.title}</p>
                      {conf.is_free ? <span className="text-xs text-emerald-600">Miễn phí</span>
                        : <span className="text-xs text-violet-600">Có phí</span>}
                    </td>
                    <td className="px-4 py-4 table-cell text-gray-500">{formatDate(conf.start_date)}</td>
                    <td className="px-4 py-4"><Badge status={conf.status} label={statusLabels[conf.status]} /></td>
                    <td className="px-4 py-4 table-cell text-xs">{toVietnamesePlatform(conf.platform)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="relative inline-block">
                        <button onClick={() => setOpenMenu(openMenu === conf.id ? null : conf.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                          <MoreHorizontal size={16} className="text-gray-500" />
                        </button>
                        {openMenu === conf.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setOpenMenu(null)} />
                            <div className="absolute right-0 top-8 w-44 bg-white rounded-xl shadow-elevated border border-gray-100 z-20 py-1">
                              <MenuBtn icon={Eye}  label="Xem chi tiết" to={`/organizer/conferences/${conf.id}`} onClick={() => setOpenMenu(null)} />
                              <MenuBtn icon={Edit} label="Chỉnh sửa" to={`/organizer/conferences/${conf.id}/edit`} onClick={() => setOpenMenu(null)} />
                              {conf.status === 'draft' && (
                                <button onClick={() => { publishMutation.mutate(conf.id); setOpenMenu(null); }}
                                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                  <Send size={14} /> Xuất bản
                                </button>
                              )}
                              {['published', 'ongoing'].includes(conf.status) && (
                                <button onClick={() => { setConfirm({ type: 'cancel', conf }); setOpenMenu(null); }}
                                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-orange-600 hover:bg-orange-50">
                                  <Ban size={14} /> Hủy
                                </button>
                              )}
                              {conf.status === 'draft' && (
                                <button onClick={() => { setConfirm({ type: 'delete', conf }); setOpenMenu(null); }}
                                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                                  <Trash2 size={14} /> Xóa
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data?.pagination && (
          <div className="px-6 py-4 border-t border-gray-100">
            <Pagination page={page} totalPages={data.pagination.totalPages} onChange={setPage} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.type === 'delete' ? 'Xóa hội thảo' : 'Hủy hội thảo'}
        message={confirm?.type === 'delete'
          ? `Bạn có chắc muốn xóa "${confirm?.conf?.title}"?`
          : `Bạn có chắc muốn hủy "${confirm?.conf?.title}"?`}
        confirmLabel={confirm?.type === 'delete' ? 'Xóa' : 'Hủy hội thảo'}
        danger
        loading={deleteMutation.isPending || cancelMutation.isPending}
        onConfirm={() => {
          if (confirm?.type === 'delete') deleteMutation.mutate(confirm.conf.id);
          else cancelMutation.mutate({ id: confirm.conf.id, reason: 'Organizer hủy' });
        }}
      />
    </div>
  );
}

function MenuBtn({ icon: Icon, label, to, onClick }) {
  return (
    <Link to={to} onClick={onClick}
      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
      <Icon size={14} /> {label}
    </Link>
  );
}
