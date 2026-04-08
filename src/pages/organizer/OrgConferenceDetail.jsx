import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { conferenceAPI, sessionAPI, ticketAPI, registrationAPI } from '../../services/api';
import { ArrowLeft, Edit, Send, Ban, BarChart3, Users, Calendar, Plus, Download } from 'lucide-react';
import { formatDate, formatDateTime, formatCurrency, statusLabels, downloadBlob } from '../../utils';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import {
  sessionTypeLabels,
  toVietnameseSessionType,
  toVietnameseSessionStatus,
  toVietnamesePlatform,
} from '../../constants/display';
import './OrgConferenceDetail.css';

export default function OrgConferenceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState('overview');
  const [sessionModal, setSessionModal] = useState(false);
  const [ticketModal, setTicketModal] = useState(false);

  const { data: conf, isLoading } = useQuery({
    queryKey: ['conference', id],
    queryFn: () => conferenceAPI.getById(id).then((r) => r.data.data),
  });

  const { data: stats } = useQuery({
    queryKey: ['conference-stats', id],
    queryFn: () => conferenceAPI.getStats(id).then((r) => r.data.data),
    enabled: !!conf,
  });

  const { data: sessions } = useQuery({
    queryKey: ['sessions', id],
    queryFn: () => sessionAPI.getByConference(id).then((r) => r.data.data),
    enabled: !!conf,
  });

  const { data: tickets } = useQuery({
    queryKey: ['tickets', id],
    queryFn: () => ticketAPI.getAll(id).then((r) => r.data.data),
    enabled: !!conf,
  });

  const publishMutation = useMutation({
    mutationFn: () => conferenceAPI.publish(id),
    onSuccess: () => { toast.success('Xuất bản thành công!'); qc.invalidateQueries(['conference', id]); },
    onError: (e) => toast.error(e.response?.data?.message || 'Lỗi xuất bản'),
  });

  const cancelMutation = useMutation({
    mutationFn: () => conferenceAPI.cancel(id, 'Organizer hủy'),
    onSuccess: () => { toast.success('Đã hủy hội thảo'); qc.invalidateQueries(['conference', id]); },
  });

  const exportMutation = useMutation({
    mutationFn: () => registrationAPI.exportExcel(id),
    onSuccess: (res) => downloadBlob(res.data, `registrations_${id}.xlsx`),
    onError: () => toast.error('Không thể xuất dữ liệu'),
  });

  if (isLoading) return <div className="skeleton h-96 rounded-2xl" />;
  if (!conf) return <div className="text-center py-20 text-gray-500">Hội thảo không tồn tại</div>;

  const tabs = ['overview', 'sessions', 'tickets', 'registrations'];
  const tabLabels = { overview: 'Tổng quan', sessions: 'Phiên', tickets: 'Vé', registrations: 'Đăng ký' };

  return (
    <div className="org-conference-detail-page space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={() => navigate('/organizer/conferences')} className="p-2 rounded-lg hover:bg-gray-100 mt-1">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="page-title">{conf.title}</h1>
            <Badge status={conf.status} label={statusLabels[conf.status]} />
          </div>
          <p className="text-gray-500 text-sm">{formatDateTime(conf.start_date)} → {formatDateTime(conf.end_date)}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Link to={`/organizer/conferences/${id}/edit`} className="btn-secondary btn-sm"><Edit size={15} /> Sửa</Link>
          {conf.status === 'draft' && (
            <button onClick={() => publishMutation.mutate()} disabled={publishMutation.isPending} className="btn-primary btn-sm">
              <Send size={15} /> {publishMutation.isPending ? '...' : 'Xuất bản'}
            </button>
          )}
          {['published', 'ongoing'].includes(conf.status) && (
            <button onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isPending} className="btn-danger btn-sm">
              <Ban size={15} /> Hủy
            </button>
          )}
        </div>
      </div>

      {/* KPI */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Tổng đăng ký', value: stats.registrations?.total_registrations || 0, icon: Users },
            { label: 'Đã xác nhận', value: stats.registrations?.confirmed || 0, icon: Calendar },
            { label: 'Đã tham dự', value: stats.registrations?.attended || 0, icon: BarChart3 },
            { label: 'Doanh thu', value: formatCurrency(stats.registrations?.total_revenue || 0), icon: BarChart3 },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="card p-4">
              <p className="text-xl font-bold text-gray-800">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={clsx('px-5 py-3 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors',
              tab === t ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700')}>
            {tabLabels[t]}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="card p-5 space-y-3">
            <h3 className="font-semibold text-gray-800">Thông tin chung</h3>
            {[
              ['Nền tảng', toVietnamesePlatform(conf.platform)],
              ['Ngôn ngữ', conf.language?.toUpperCase()],
              ['Múi giờ', conf.timezone],
              ['Giới hạn', conf.max_attendees ? `${conf.max_attendees} người` : 'Không giới hạn'],
              ['Loại', conf.is_free ? 'Miễn phí' : 'Có phí'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm">
                <span className="text-gray-500">{k}</span>
                <span className="font-medium text-gray-700">{v}</span>
              </div>
            ))}
          </div>
          {conf.meeting_url && (
            <div className="card p-5">
              <h3 className="font-semibold text-gray-800 mb-3">Link phòng họp</h3>
              <a href={conf.meeting_url} target="_blank" rel="noreferrer"
                className="text-sm text-primary-600 hover:underline break-all">{conf.meeting_url}</a>
            </div>
          )}
        </div>
      )}

      {/* Sessions Tab */}
      {tab === 'sessions' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={() => setSessionModal(true)} className="btn-primary btn-sm">
              <Plus size={15} /> Thêm phiên
            </button>
          </div>
          <div className="space-y-3">
            {sessions?.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-8">Chưa có phiên nào. Thêm phiên đầu tiên!</p>
            ) : sessions?.map((s) => (
              <div key={s.id} className="card p-4 flex items-center gap-4">
                <div className="text-center shrink-0 w-14">
                  <p className="text-xs text-gray-400">{formatDate(s.start_time, 'dd/MM')}</p>
                  <p className="font-bold text-primary-600 text-sm">{formatDate(s.start_time, 'HH:mm')}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-800 truncate">{s.title}</p>
                  <p className="text-xs text-gray-500">{toVietnameseSessionType(s.session_type)} {s.track ? `· ${s.track}` : ''}</p>
                </div>
                <Badge status={s.status} label={toVietnameseSessionStatus(s.status)} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tickets Tab */}
      {tab === 'tickets' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={() => setTicketModal(true)} className="btn-primary btn-sm">
              <Plus size={15} /> Thêm loại vé
            </button>
          </div>
          <div className="space-y-3">
            {tickets?.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-8">Chưa có loại vé nào.</p>
            ) : tickets?.map((t) => (
              <div key={t.id} className="card p-4 flex items-center gap-4">
                <div className="flex-1">
                  <p className="font-medium text-sm text-gray-800">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.quantity ? `${t.quantity_sold}/${t.quantity} chỗ` : 'Không giới hạn'}</p>
                </div>
                <p className="font-bold text-primary-600">{formatCurrency(t.price)}</p>
                {!t.is_active && <Badge status="cancelled" label="Đã đóng" />}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Registrations Tab */}
      {tab === 'registrations' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={() => exportMutation.mutate()} disabled={exportMutation.isPending}
              className="btn-secondary btn-sm">
              <Download size={15} /> {exportMutation.isPending ? 'Đang xuất...' : 'Xuất Excel'}
            </button>
          </div>
          <Link to={`/organizer/conferences/${id}/registrations`} className="btn-primary btn-sm">
            <Users size={15} /> Xem danh sách đăng ký
          </Link>
        </div>
      )}

      {/* Session Modal */}
      <AddSessionModal open={sessionModal} onClose={() => setSessionModal(false)} conferenceId={id}
        onSuccess={() => { setSessionModal(false); qc.invalidateQueries(['sessions', id]); }} />

      {/* Ticket Modal */}
      <AddTicketModal open={ticketModal} onClose={() => setTicketModal(false)} conferenceId={id}
        onSuccess={() => { setTicketModal(false); qc.invalidateQueries(['tickets', id]); }} />
    </div>
  );
}

function AddSessionModal({ open, onClose, conferenceId, onSuccess }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const onSubmit = (formData) => {
    const start = new Date(formData.start_time);
    const end = new Date(formData.end_time);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      toast.error('Thoi gian phien khong hop le');
      return;
    }

    if (end <= start) {
      toast.error('Thoi gian ket thuc phai sau thoi gian bat dau');
      return;
    }

    mutation.mutate({
      ...formData,
      start_time: start.toISOString(),
      end_time: end.toISOString(),
    });
  };

  const mutation = useMutation({
    mutationFn: (d) => sessionAPI.create(conferenceId, d),
    onSuccess: () => { toast.success('Thêm phiên thành công'); reset(); onSuccess(); },
    onError: (e) => toast.error(e.response?.data?.message || 'Lỗi'),
  });

  return (
    <Modal open={open} onClose={onClose} title="Thêm phiên hội thảo" size="md"
      footer={<>
        <button className="btn-ghost" onClick={onClose}>Hủy</button>
        <button className="btn-primary" onClick={handleSubmit(onSubmit)} disabled={mutation.isPending}>
          {mutation.isPending ? 'Đang lưu...' : 'Thêm phiên'}
        </button>
      </>}>
      <div className="space-y-4">
        <div>
          <label className="label">Tiêu đề *</label>
          <input type="text" className="input" {...register('title', { required: 'Bắt buộc' })} />
          {errors.title && <p className="form-error">{errors.title.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Bắt đầu *</label>
            <input type="datetime-local" className="input" {...register('start_time', { required: 'Bắt buộc' })} />
          </div>
          <div>
            <label className="label">Kết thúc *</label>
            <input type="datetime-local" className="input" {...register('end_time', { required: 'Bắt buộc' })} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Loại phiên</label>
            <select className="input" {...register('session_type')}>
              {Object.entries(sessionTypeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Track / Phòng</label>
            <input type="text" className="input" placeholder="VD: Track A" {...register('track')} />
          </div>
        </div>
        <div>
          <label className="label">Link phòng họp</label>
          <input type="url" className="input" placeholder="https://zoom.us/j/..." {...register('meeting_url')} />
        </div>
      </div>
    </Modal>
  );
}

function AddTicketModal({ open, onClose, conferenceId, onSuccess }) {
  const { register, handleSubmit, reset } = useForm({ defaultValues: { price: 0, currency: 'VND' } });
  const mutation = useMutation({
    mutationFn: (d) => ticketAPI.create(conferenceId, { ...d, price: Number(d.price) }),
    onSuccess: () => { toast.success('Thêm loại vé thành công'); reset(); onSuccess(); },
    onError: (e) => toast.error(e.response?.data?.message || 'Lỗi'),
  });

  return (
    <Modal open={open} onClose={onClose} title="Thêm loại vé" size="md"
      footer={<>
        <button className="btn-ghost" onClick={onClose}>Hủy</button>
        <button className="btn-primary" onClick={handleSubmit((d) => mutation.mutate(d))} disabled={mutation.isPending}>
          {mutation.isPending ? '...' : 'Thêm vé'}
        </button>
      </>}>
      <div className="space-y-4">
        <div><label className="label">Tên loại vé *</label>
          <input type="text" className="input" placeholder="VD: Vé Standard" {...register('name', { required: true })} />
        </div>
        <div><label className="label">Mô tả</label>
          <input type="text" className="input" {...register('description')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Giá (VND)</label>
            <input type="number" min={0} className="input" {...register('price')} />
          </div>
          <div><label className="label">Số lượng</label>
            <input type="number" min={1} className="input" placeholder="Không giới hạn" {...register('quantity')} />
          </div>
        </div>
      </div>
    </Modal>
  );
}
