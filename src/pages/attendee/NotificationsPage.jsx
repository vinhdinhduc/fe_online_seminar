import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationAPI } from '../../services/api';
import { formatRelative } from '../../utils';
import { Bell, CheckCheck, CheckCircle2, MailOpen } from 'lucide-react';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import clsx from 'clsx';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [isRead, setIsRead] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['notifications', page, isRead],
    queryFn: () =>
      notificationAPI
        .getAll({ page, limit: 12, is_read: isRead || undefined })
        .then((r) => r.data),
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationAPI.markRead(id),
    onSuccess: () => {
      qc.invalidateQueries(['notifications']);
      qc.invalidateQueries(['notification-unread']);
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationAPI.markAllRead(),
    onSuccess: () => {
      toast.success('Đã đánh dấu tất cả là đã đọc');
      qc.invalidateQueries(['notifications']);
      qc.invalidateQueries(['notification-unread']);
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Không thể cập nhật thông báo'),
  });

  const items = data?.data || [];

  return (
    <div className="section py-8 space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="page-title">Thông báo</h1>
        <button
          onClick={() => markAllMutation.mutate()}
          disabled={markAllMutation.isPending}
          className="btn-secondary btn-sm"
        >
          <CheckCheck size={15} /> Đánh dấu tất cả đã đọc
        </button>
      </div>

      <div className="card p-4 flex items-center gap-3 flex-wrap">
        <select
          className="input w-56"
          value={isRead}
          onChange={(e) => {
            setIsRead(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Tất cả thông báo</option>
          <option value="false">Chưa đọc</option>
          <option value="true">Đã đọc</option>
        </select>
        <p className="text-sm text-gray-500">Tổng: {data?.pagination?.total || 0} thông báo</p>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="divide-y">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-20 skeleton mx-4 my-2 rounded" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={Bell}
              title="Chưa có thông báo"
              description="Thông báo mới sẽ xuất hiện tại đây khi có cập nhật từ hệ thống hoặc ban tổ chức."
            />
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((item) => {
              const actionHref = item.action_url || '/';
              return (
                <div
                  key={item.id}
                  className={clsx(
                    'px-5 py-4 transition-colors',
                    item.is_read ? 'bg-white' : 'bg-blue-50/40',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={clsx(
                        'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
                        item.is_read ? 'bg-gray-100 text-gray-500' : 'bg-blue-100 text-blue-700',
                      )}>
                        {item.is_read ? <MailOpen size={16} /> : <Bell size={16} />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{item.title}</p>
                        <p className="text-sm text-gray-600 mt-0.5 whitespace-pre-wrap">{item.message}</p>
                        <p className="text-xs text-gray-400 mt-1.5">{formatRelative(item.created_at)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!item.is_read && (
                        <button
                          onClick={() => markReadMutation.mutate(item.id)}
                          disabled={markReadMutation.isPending}
                          className="btn-ghost btn-sm text-xs"
                        >
                          <CheckCircle2 size={13} /> Đã đọc
                        </button>
                      )}
                      <a href={actionHref} className="btn-secondary btn-sm text-xs">
                        Mở
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {data?.pagination && (
          <div className="px-6 py-4 border-t border-gray-100">
            <Pagination
              page={page}
              totalPages={data.pagination.totalPages}
              onChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
