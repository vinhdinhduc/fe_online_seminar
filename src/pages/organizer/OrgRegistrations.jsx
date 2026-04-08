import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { registrationAPI, notificationAPI } from '../../services/api';
import { Download, CheckCircle, BellRing } from 'lucide-react';
import { formatDate, formatCurrency, registrationStatusLabels, downloadBlob } from '../../utils';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';
import './OrgRegistrations.css';

export default function OrgRegistrations() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [announcementOpen, setAnnouncementOpen] = useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementMessage, setAnnouncementMessage] = useState('');
  const [sendEmail, setSendEmail] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['conf-registrations', id, page, status],
    queryFn: () => registrationAPI.getByConference(id, { page, limit: 15, status: status || undefined }).then((r) => r.data),
  });

  const approveMutation = useMutation({
    mutationFn: (regId) => registrationAPI.approve(regId),
    onSuccess: () => { toast.success('Đã phê duyệt đăng ký'); qc.invalidateQueries(['conf-registrations']); },
    onError: (e) => toast.error(e.response?.data?.message || 'Lỗi'),
  });

  const exportMutation = useMutation({
    mutationFn: () => registrationAPI.exportExcel(id),
    onSuccess: (res) => downloadBlob(res.data, `registrations_${id}.xlsx`),
    onError: () => toast.error('Lỗi xuất dữ liệu'),
  });

  const announcementMutation = useMutation({
    mutationFn: (payload) => notificationAPI.sendConferenceAnnouncement(id, payload),
    onSuccess: (res) => {
      const sent = res.data?.data?.recipients || 0;
      toast.success(`Đã gửi thông báo cho ${sent} người nhận`);
      setAnnouncementOpen(false);
      setAnnouncementTitle('');
      setAnnouncementMessage('');
      setSendEmail(false);
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Không thể gửi thông báo'),
  });

  const regs = data?.data || [];

  return (
    <div className="org-registrations-page space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Danh sách đăng ký</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAnnouncementOpen(true)}
            className="btn-primary btn-sm"
          >
            <BellRing size={15} /> Gửi thông báo
          </button>
          <button onClick={() => exportMutation.mutate()} disabled={exportMutation.isPending} className="btn-secondary btn-sm">
            <Download size={15} /> Xuất Excel
          </button>
        </div>
      </div>

      <div className="card p-4 flex gap-3">
        <select className="input w-48" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(registrationStatusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <p className="text-sm text-gray-500 self-center">
          Tổng: {data?.pagination?.total || 0} đăng ký
        </p>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="divide-y">{[...Array(8)].map((_, i) => <div key={i} className="h-14 skeleton mx-4 my-2 rounded" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="table-header text-left px-6 py-3">Người đăng ký</th>
                  <th className="table-header text-left px-4 py-3">Mã vé</th>
                  <th className="table-header text-left px-4 py-3">Loại vé</th>
                  <th className="table-header text-left px-4 py-3">Số tiền</th>
                  <th className="table-header text-left px-4 py-3">Trạng thái</th>
                  <th className="table-header text-left px-4 py-3">Ngày đăng ký</th>
                  <th className="table-header px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {regs.map((reg) => (
                  <tr key={reg.id} className="table-row">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar src={reg.user?.avatar_url} name={reg.user?.full_name} size="sm" />
                        <div>
                          <p className="text-sm font-medium text-gray-800">{reg.user?.full_name}</p>
                          <p className="text-xs text-gray-500">{reg.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{reg.ticket_code}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{reg.ticketType?.name}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-700">{formatCurrency(reg.final_amount)}</td>
                    <td className="px-4 py-3"><Badge status={reg.status} label={registrationStatusLabels[reg.status]} /></td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(reg.created_at)}</td>
                    <td className="px-6 py-3 text-right">
                      {reg.status === 'pending' && (
                        <button onClick={() => approveMutation.mutate(reg.id)}
                          disabled={approveMutation.isPending}
                          className="btn-sm bg-green-50 text-green-700 hover:bg-green-100 rounded-lg px-3 py-1.5 text-xs font-medium flex items-center gap-1">
                          <CheckCircle size={12} /> Phê duyệt
                        </button>
                      )}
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

      <Modal
        open={announcementOpen}
        onClose={() => setAnnouncementOpen(false)}
        title="Gửi thông báo cho người tham dự"
        size="md"
        footer={(
          <>
            <button className="btn-ghost btn-sm" onClick={() => setAnnouncementOpen(false)}>
              Hủy
            </button>
            <button
              className="btn-primary btn-sm"
              disabled={announcementMutation.isPending}
              onClick={() => {
                const title = announcementTitle.trim();
                const message = announcementMessage.trim();
                if (!title || !message) {
                  toast.error('Vui lòng nhập đủ tiêu đề và nội dung');
                  return;
                }

                const allowedStatuses = ['pending', 'confirmed', 'attended', 'waitlisted'];
                const targetStatuses = status && allowedStatuses.includes(status)
                  ? [status]
                  : undefined;

                announcementMutation.mutate({
                  title,
                  message,
                  send_email: sendEmail,
                  statuses: targetStatuses,
                });
              }}
            >
              {announcementMutation.isPending ? 'Đang gửi...' : 'Gửi thông báo'}
            </button>
          </>
        )}
      >
        <div className="space-y-4">
          <div>
            <label className="label">Tiêu đề</label>
            <input
              type="text"
              className="input"
              value={announcementTitle}
              onChange={(e) => setAnnouncementTitle(e.target.value)}
              placeholder="VD: Cập nhật lịch bắt đầu phiên keynote"
            />
          </div>

          <div>
            <label className="label">Nội dung</label>
            <textarea
              rows={5}
              className="input"
              value={announcementMessage}
              onChange={(e) => setAnnouncementMessage(e.target.value)}
              placeholder="Nhập nội dung bạn muốn gửi đến người tham dự"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
            />
            Gửi kèm email cho người nhận
          </label>

          <p className="text-xs text-gray-500">
            Bộ lọc gửi hiện tại: {status ? registrationStatusLabels[status] : 'Đã xác nhận + Đã tham dự'}
          </p>
        </div>
      </Modal>
    </div>
  );
}
