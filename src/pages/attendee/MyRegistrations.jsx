import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { registrationAPI, sessionAPI } from '../../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, QrCode, XCircle, Video } from 'lucide-react';
import { formatDate, formatDateTime, formatCurrency, registrationStatusLabels } from '../../utils';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Modal from '../../components/common/Modal';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import './MyRegistrations.css';

export default function MyRegistrations() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [qrTarget, setQrTarget] = useState(null);

  const pickSessionId = (sessions = []) => {
    if (!Array.isArray(sessions) || sessions.length === 0) return null;

    const byTimeAsc = [...sessions].sort(
      (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime(),
    );

    const liveSession = byTimeAsc.find((s) => s?.status === 'live');
    if (liveSession?.id) return liveSession.id;

    const upcoming = byTimeAsc.find((s) => ['scheduled', 'ongoing'].includes(s?.status));
    if (upcoming?.id) return upcoming.id;

    return byTimeAsc[0]?.id || null;
  };

  const handleJoinLive = async (reg) => {
    try {
      const directSessionId = pickSessionId(reg?.conference?.sessions || []);
      if (directSessionId) {
        navigate(`/live/${directSessionId}`);
        return;
      }

      if (!reg?.conference?.id) {
        toast.error('Không tìm thấy hội thảo để tham gia');
        return;
      }

      const res = await sessionAPI.getByConference(reg.conference.id);
      const sessionId = pickSessionId(res.data?.data || []);

      if (!sessionId) {
        toast.error('Hội thảo chưa có phiên khả dụng để tham gia');
        return;
      }

      navigate(`/live/${sessionId}`);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Không thể truy cập phòng hội thảo');
    }
  };

  const { data, isLoading } = useQuery({
    queryKey: ['my-registrations', page],
    queryFn: () => registrationAPI.getMy({ page, limit: 10 }).then((r) => r.data),
  });

  const cancelMutation = useMutation({
    mutationFn: (id) => registrationAPI.cancel(id),
    onSuccess: () => { toast.success('Đã hủy đăng ký'); qc.invalidateQueries(['my-registrations']); setCancelTarget(null); },
    onError: (e) => toast.error(e.response?.data?.message || 'Không thể hủy'),
  });

  const regs = data?.data || [];

  return (
    <div className="my-registrations-page section py-8">
      <h1 className="page-title mb-6">Đăng ký của tôi</h1>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}</div>
      ) : regs.length === 0 ? (
        <EmptyState icon={Calendar} title="Chưa có đăng ký nào"
          description="Tham gia hội thảo ngay để thấy đăng ký của bạn tại đây"
          action={<Link to="/conferences" className="btn-primary">Khám phá hội thảo</Link>} />
      ) : (
        <div className="space-y-4">
          {regs.map((reg) => (
            <div key={reg.id} className="card p-5 flex gap-4">
              <div className="w-16 h-16 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                <Calendar size={26} className="text-primary-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link to={`/conferences/${reg.conference?.slug}`}
                      className="font-semibold text-gray-800 hover:text-primary-600 transition-colors line-clamp-1">
                      {reg.conference?.title}
                    </Link>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formatDate(reg.conference?.start_date)} · {reg.ticketType?.name}
                    </p>
                  </div>
                  <Badge status={reg.status} label={registrationStatusLabels[reg.status]} />
                </div>
                <div className="flex items-center gap-4 mt-3 flex-wrap">
                  <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded">{reg.ticket_code}</span>
                  <span className="text-xs font-semibold text-primary-600">{formatCurrency(reg.final_amount)}</span>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  {reg.qr_code_url && (
                    <button onClick={() => setQrTarget(reg)} className="btn-sm btn-secondary text-xs py-1.5 px-3">
                      <QrCode size={13} /> QR Code
                    </button>
                  )}
                  {reg.conference?.status === 'ongoing' && reg.status === 'confirmed' && (
                    <button
                      onClick={() => handleJoinLive(reg)}
                      className="btn-sm btn-primary text-xs py-1.5 px-3"
                    >
                      <Video size={13} /> Tham gia
                    </button>
                  )}
                  {['pending', 'confirmed'].includes(reg.status) && (
                    <button onClick={() => setCancelTarget(reg)}
                      className="btn-sm btn-ghost text-xs py-1.5 px-3 text-red-500 hover:bg-red-50">
                      <XCircle size={13} /> Hủy
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          <Pagination page={page} totalPages={data?.pagination?.totalPages || 1} onChange={setPage} />
        </div>
      )}

      <ConfirmDialog open={!!cancelTarget} onClose={() => setCancelTarget(null)}
        title="Hủy đăng ký" danger
        message={`Bạn có chắc muốn hủy đăng ký hội thảo "${cancelTarget?.conference?.title}"?`}
        confirmLabel="Hủy đăng ký"
        loading={cancelMutation.isPending}
        onConfirm={() => cancelMutation.mutate(cancelTarget?.id)} />

      <Modal open={!!qrTarget} onClose={() => setQrTarget(null)} title="QR Code vé tham dự" size="sm">
        <div className="flex flex-col items-center gap-4 py-4">
          {qrTarget?.qr_code_url ? (
            <img src={qrTarget.qr_code_url} alt="QR" className="w-48 h-48" />
          ) : (
            <QRCodeSVG value={qrTarget?.ticket_code || ''} size={192} level="H"
              fgColor="#1F4E79" bgColor="#FFFFFF" />
          )}
          <div className="text-center">
            <p className="font-mono text-sm font-semibold text-gray-700">{qrTarget?.ticket_code}</p>
            <p className="text-xs text-gray-500 mt-1">{qrTarget?.conference?.title}</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
