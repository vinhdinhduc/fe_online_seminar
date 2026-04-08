import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { conferenceAPI, registrationAPI, couponAPI } from '../../services/api';
import { formatDate, formatDateTime, formatCurrency, statusLabels } from '../../utils';
import { Calendar, Clock, Users, Globe, Tag, ChevronRight, Video, CheckCircle, Ticket } from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { toVietnamesePlatform, toVietnameseSessionType } from '../../constants/display';
import './ConferenceDetail.css';

const normalizeTags = (rawTags) => {
  if (Array.isArray(rawTags)) return rawTags.filter(Boolean);
  if (!rawTags) return [];

  if (typeof rawTags === 'string') {
    const trimmed = rawTags.trim();
    if (!trimmed) return [];

    // Supports tags stored as JSON string, e.g. "[\"tech\",\"ai\"]".
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
      } catch {
        // Fallback to comma-separated parsing below.
      }
    }

    return trimmed
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }

  return [];
};

export default function ConferenceDetail() {
  const { slug } = useParams();
  const { isAuth } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');
  const [regModal, setRegModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [coupon, setCoupon] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const { data: conf, isLoading } = useQuery({
    queryKey: ['conference', slug],
    queryFn: () => conferenceAPI.getBySlug(slug).then((r) => r.data.data),
  });

  const registerMutation = useMutation({
    mutationFn: (d) => registrationAPI.register(d),
    onSuccess: (res) => {
      const { registration, paymentUrl } = res.data.data;
      if (paymentUrl) {
        window.location.href = paymentUrl;
      } else {
        toast.success('Đăng ký thành công!');
        setRegModal(false);
        navigate('/my-registrations');
      }
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Đăng ký thất bại'),
  });

  const applyCoupon = async () => {
    if (!coupon) return;
    setCouponLoading(true);
    try {
      const { data } = await couponAPI.validate(coupon, conf.id);
      setCouponData(data.data);
      toast.success('Áp dụng mã giảm giá thành công!');
    } catch (e) { toast.error(e.response?.data?.message || 'Mã không hợp lệ'); setCouponData(null); }
    finally { setCouponLoading(false); }
  };

  const calcFinalPrice = (price) => {
    if (!couponData) return price;
    if (couponData.discount_type === 'percentage') return price * (1 - couponData.discount_value / 100);
    return Math.max(0, price - couponData.discount_value);
  };

  const handleRegister = () => {
    if (!isAuth) { navigate('/login', { state: { from: { pathname: `/conferences/${slug}` } } }); return; }
    if (!selectedTicket) { toast.error('Vui lòng chọn loại vé'); return; }
    registerMutation.mutate({
      conference_id: conf.id,
      ticket_type_id: selectedTicket.id,
      coupon_code: coupon || undefined,
    });
  };

  const tabs = ['overview', 'schedule', 'speakers', 'register'];
  const tabLabels = { overview: 'Tổng quan', schedule: 'Chương trình', speakers: 'Diễn giả', register: 'Đăng ký' };

  if (isLoading) return (
    <div className="section py-8">
      <div className="skeleton h-72 rounded-2xl mb-6" />
      <div className="grid grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
      </div>
    </div>
  );

  if (!conf) return <div className="section py-20 text-center"><p className="text-gray-500">Hội thảo không tồn tại</p></div>;

  const isOngoing = conf.status === 'ongoing';
  const isPublished = conf.status === 'published';
  const tags = normalizeTags(conf.tags);

  return (
    <div className="conference-detail-page">
      {/* Banner */}
      <div className="relative h-64 lg:h-80 bg-gradient-to-br from-primary-600 to-primary-400 overflow-hidden">
        {conf.banner_url && <img src={conf.banner_url} alt={conf.title} className="w-full h-full object-cover opacity-30" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 section pb-8">
          <div className="flex gap-2 mb-3">
            <Badge status={conf.status} label={statusLabels[conf.status]} />
            {conf.is_free && <Badge status="free" label="Miễn phí" />}
            {isOngoing && <span className="badge bg-red-500 text-white"><span className="live-dot" />LIVE</span>}
          </div>
          <h1 className="text-2xl lg:text-4xl font-display font-bold text-white mb-2">{conf.title}</h1>
          <p className="text-white/80 text-sm">Tổ chức bởi {conf.organizer?.full_name}</p>
        </div>
      </div>

      <div className="section py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
              {tabs.map((t) => (
                <button key={t} onClick={() => setActiveTab(t)}
                  className={clsx('px-5 py-3 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors',
                    activeTab === t ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700')}>
                  {tabLabels[t]}
                </button>
              ))}
            </div>

            {/* Overview */}
            {activeTab === 'overview' && (
              <div>
                {conf.description && (
                  <div className="prose prose-sm max-w-none text-gray-700 mb-8"
                    dangerouslySetInnerHTML={{ __html: conf.description }} />
                )}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-medium">
                        <Tag size={11} /> {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Schedule */}
            {activeTab === 'schedule' && (
              <div className="space-y-4">
                {conf.sessions?.length === 0 ? (
                  <p className="text-gray-500 text-sm">Chương trình đang được cập nhật...</p>
                ) : (
                  conf.sessions?.map((s) => (
                    <div key={s.id} className="card p-4 flex gap-4">
                      <div className="shrink-0 text-center w-16">
                        <p className="text-xs text-gray-400">{formatDate(s.start_time, 'dd/MM')}</p>
                        <p className="font-bold text-primary-600 text-sm">{formatDate(s.start_time, 'HH:mm')}</p>
                      </div>
                      <div className="border-l border-gray-200 pl-4 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-semibold text-gray-800 text-sm">{s.title}</h4>
                          <span className="badge bg-gray-100 text-gray-600 shrink-0">{toVietnameseSessionType(s.session_type)}</span>
                        </div>
                        {s.track && <p className="text-xs text-primary-500 mt-0.5">{s.track}</p>}
                        {s.speakers?.length > 0 && (
                          <div className="flex items-center gap-2 mt-2">
                            {s.speakers.map((sp) => (
                              <div key={sp.id} className="flex items-center gap-1.5">
                                <Avatar src={sp.avatar_url} name={sp.full_name} size="xs" />
                                <span className="text-xs text-gray-600">{sp.full_name}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {isOngoing && s.meeting_url && (
                          <Link to={`/live/${s.id}`} className="inline-flex items-center gap-1.5 mt-2 text-xs text-primary-600 font-medium hover:underline">
                            <Video size={12} /> Tham gia phiên
                          </Link>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Speakers */}
            {activeTab === 'speakers' && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {conf.sessions?.flatMap((s) => s.speakers || [])
                  .filter((sp, i, a) => a.findIndex((x) => x.id === sp.id) === i)
                  .map((sp) => (
                    <div key={sp.id} className="card p-4 text-center">
                      <Avatar src={sp.avatar_url} name={sp.full_name} size="xl" className="mx-auto mb-3" />
                      <p className="font-semibold text-sm text-gray-800">{sp.full_name}</p>
                      {sp.bio && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{sp.bio}</p>}
                    </div>
                  ))}
              </div>
            )}

            {/* Register tab */}
            {activeTab === 'register' && (
              <div>
                {!isPublished && !isOngoing ? (
                  <p className="text-gray-500 text-sm">Đăng ký chưa được mở hoặc hội thảo đã kết thúc.</p>
                ) : (
                  <div className="space-y-3">
                    {conf.ticketTypes?.map((t) => (
                      <div key={t.id} onClick={() => setSelectedTicket(t)}
                        className={clsx('card p-4 cursor-pointer border-2 transition-all',
                          selectedTicket?.id === t.id ? 'border-primary-400 bg-primary-50' : 'border-transparent hover:border-primary-200')}>
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-gray-800">{t.name}</h4>
                            {t.description && <p className="text-xs text-gray-500 mt-0.5">{t.description}</p>}
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-primary-600">{formatCurrency(t.price)}</p>
                            {t.quantity && <p className="text-xs text-gray-400">{t.quantity - t.quantity_sold} chỗ còn</p>}
                          </div>
                        </div>
                      </div>
                    ))}
                    <button onClick={() => setRegModal(true)} className="btn-primary w-full justify-center py-3 mt-4">
                      <Ticket size={18} /> Đăng ký ngay
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card p-5 space-y-4">
              <h3 className="font-semibold text-gray-800">Thông tin sự kiện</h3>
              <InfoRow icon={Calendar} label="Ngày bắt đầu" value={formatDateTime(conf.start_date)} />
              <InfoRow icon={Clock}    label="Ngày kết thúc" value={formatDateTime(conf.end_date)} />
              <InfoRow icon={Globe}   label="Nền tảng" value={toVietnamesePlatform(conf.platform)} />
              {conf.max_attendees && <InfoRow icon={Users} label="Giới hạn" value={`${conf.max_attendees} người`} />}
              {conf.language && <InfoRow icon={Tag} label="Ngôn ngữ" value={conf.language.toUpperCase()} />}
            </div>

            {(isPublished || isOngoing) && (
              <button onClick={() => { setActiveTab('register'); setRegModal(false); }}
                className="btn-primary w-full justify-center py-3">
                <Ticket size={18} />
                {isOngoing ? 'Tham gia ngay' : 'Đăng ký tham dự'}
              </button>
            )}

            {conf.organizer && (
              <div className="card p-4">
                <p className="text-xs text-gray-500 mb-3">Ban tổ chức</p>
                <div className="flex items-center gap-3">
                  <Avatar src={conf.organizer.avatar_url} name={conf.organizer.full_name} size="md" />
                  <div>
                    <p className="font-semibold text-sm text-gray-800">{conf.organizer.full_name}</p>
                    {conf.organizer.bio && <p className="text-xs text-gray-500 line-clamp-2">{conf.organizer.bio}</p>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Registration Modal */}
      <Modal open={regModal} onClose={() => setRegModal(false)} title="Xác nhận đăng ký" size="md"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setRegModal(false)}>Hủy</button>
            <button className="btn-primary" onClick={handleRegister} disabled={registerMutation.isPending}>
              {registerMutation.isPending ? 'Đang xử lý...' : 'Xác nhận đăng ký'}
            </button>
          </>
        }>
        {selectedTicket && (
          <div className="space-y-4">
            <div className="bg-primary-50 rounded-xl p-4">
              <p className="text-sm font-semibold text-primary-800">{conf.title}</p>
              <p className="text-sm text-primary-600 mt-1">Loại vé: <strong>{selectedTicket.name}</strong></p>
              <p className="text-lg font-bold text-primary-700 mt-2">{formatCurrency(calcFinalPrice(selectedTicket.price))}</p>
            </div>
            <div>
              <label className="label">Mã giảm giá (tùy chọn)</label>
              <div className="flex gap-2">
                <input type="text" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  placeholder="Nhập mã..." className="input flex-1" />
                <button onClick={applyCoupon} disabled={couponLoading} className="btn-secondary px-4">
                  {couponLoading ? '...' : 'Áp dụng'}
                </button>
              </div>
              {couponData && (
                <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                  <CheckCircle size={12} /> Giảm {couponData.discount_type === 'percentage' ? `${couponData.discount_value}%` : formatCurrency(couponData.discount_value)}
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <Icon size={16} className="text-primary-400 mt-0.5 shrink-0" />
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-700">{value}</p>
      </div>
    </div>
  );
}
