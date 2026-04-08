import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { conferenceAPI, categoryAPI } from '../services/api';
import { Search, Calendar, Users, ArrowRight, Zap, Globe, Award } from 'lucide-react';
import { formatDate, formatCurrency, truncate } from '../utils';
import SkeletonCard from '../components/common/SkeletonCard';
import Badge from '../components/common/Badge';
import { statusLabels } from '../utils';
import './HomePage.css';

export default function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const { data: featured } = useQuery({
    queryKey: ['conferences', 'featured'],
    queryFn: () => conferenceAPI.getAll({ limit: 6, status: 'published' }).then((r) => r.data.data),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryAPI.getAll().then((r) => r.data.data),
  });

  const { data: publicStats } = useQuery({
    queryKey: ['conferences', 'public-stats'],
    queryFn: () => conferenceAPI.getPublicStats().then((r) => r.data.data),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/conferences?search=${encodeURIComponent(search)}`);
  };

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="home-page__hero relative bg-gradient-to-br from-primary-600 via-primary-500 to-accent-light overflow-hidden">
        <div className="home-page__hero-circles absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="home-page__hero-circle absolute rounded-full border border-white"
              style={{ width: `${(i+2)*150}px`, height: `${(i+2)*150}px`,
                top: '50%', left: '60%', transform: 'translate(-50%,-50%)', opacity: 0.3 - i*0.04 }} />
          ))}
        </div>
        <div className="section py-20 lg:py-28 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white text-sm px-4 py-1.5 rounded-full mb-6 border border-white/20">
              <Zap size={14} className="text-yellow-300" />
              Nền tảng hội thảo trực tuyến #1 Việt Nam
            </div>
            <h1 className="text-4xl lg:text-6xl font-display font-bold text-white leading-tight mb-6">
              Kết nối tri thức,<br />
              <span className="text-yellow-300">Lan toả cảm hứng</span>
            </h1>
            <p className="text-primary-100 text-lg mb-8 leading-relaxed max-w-xl">
              Tham gia hàng trăm hội thảo, webinar chất lượng cao. Học hỏi từ các chuyên gia hàng đầu và mở rộng mạng lưới quan hệ của bạn.
            </p>
            <form onSubmit={handleSearch} className="home-page__search-form flex gap-3 max-w-xl">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm kiếm hội thảo..."
                  className="input pl-11 py-3.5 bg-white border-0 shadow-lg text-base" />
              </div>
              <button type="submit" className="btn-lg bg-yellow-400 text-primary-900 hover:bg-yellow-300 font-bold shadow-lg">
                Tìm kiếm
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-gray-100">
        <div className="section py-8">
          <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto text-center">
            {[
              [publicStats?.total_conferences ?? 0, 'Hội thảo'],
              [publicStats?.total_attendees ?? 0, 'Người tham dự'],
              [publicStats?.total_speakers ?? 0, 'Diễn giả'],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="text-2xl font-display font-bold text-primary-600">{Number(n).toLocaleString('vi-VN')}+</div>
                <div className="text-sm text-gray-500 mt-0.5">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Conferences */}
      <section className="section py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-800">Hội thảo nổi bật</h2>
            <p className="text-gray-500 text-sm mt-1">Những sự kiện không thể bỏ lỡ</p>
          </div>
          <Link to="/conferences" className="flex items-center gap-1.5 text-sm text-primary-600 font-medium hover:underline">
            Xem tất cả <ArrowRight size={16} />
          </Link>
        </div>

        <div className="home-page__conference-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {!featured
            ? [...Array(6)].map((_, i) => <SkeletonCard key={i} />)
            : featured.map((conf) => <ConferenceCard key={conf.id} conf={conf} />)
          }
        </div>
      </section>

      {/* Categories */}
      {categories?.length > 0 && (
        <section className="bg-gray-50 py-16">
          <div className="section">
            <h2 className="text-2xl font-display font-bold text-gray-800 mb-8 text-center">Khám phá theo chủ đề</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <Link key={cat.id} to={`/conferences?category=${cat.id}`}
                  className="card-hover p-5 text-center group cursor-pointer">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:bg-primary-100 transition-colors">
                    <Globe size={22} className="text-primary-500" />
                  </div>
                  <p className="font-semibold text-sm text-gray-700">{cat.name}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="section py-20">
        <h2 className="text-2xl font-display font-bold text-gray-800 text-center mb-3">Tại sao chọn OCMS?</h2>
        <p className="text-gray-500 text-center mb-12 text-sm">Toàn bộ công cụ bạn cần trong một nền tảng</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Calendar, title: 'Quản lý toàn diện', desc: 'Từ tạo sự kiện đến báo cáo sau hội thảo – tất cả trong một nền tảng.' },
            { icon: Zap, title: 'Tương tác real-time', desc: 'Q&A, Poll, Chat trực tiếp giúp hội thảo sôi động và hiệu quả hơn.' },
            { icon: Award, title: 'Chứng chỉ tự động', desc: 'Hệ thống tự động cấp chứng chỉ PDF cho người tham dự đủ điều kiện.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="text-center">
              <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Icon size={26} className="text-primary-500" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary-600 py-16">
        <div className="section text-center">
          <h2 className="text-3xl font-display font-bold text-white mb-3">Sẵn sàng bắt đầu?</h2>
          <p className="text-primary-200 mb-8">Tạo tài khoản miễn phí và tham gia hội thảo ngay hôm nay.</p>
          <div className="home-page__cta-actions flex gap-4 justify-center">
            <Link to="/register" className="btn-lg bg-white text-primary-700 hover:bg-primary-50 font-bold shadow-lg">
              Đăng ký miễn phí
            </Link>
            <Link to="/conferences" className="btn-lg border-2 border-white/40 text-white hover:bg-white/10">
              Khám phá hội thảo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function ConferenceCard({ conf }) {
  return (
    <Link to={`/conferences/${conf.slug}`} className="home-page__conference-card card-hover overflow-hidden group">
      <div className="h-44 bg-gradient-to-br from-primary-100 to-primary-50 relative overflow-hidden">
        {conf.banner_url
          ? <img src={conf.banner_url} alt={conf.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center">
              <Calendar size={40} className="text-primary-200" />
            </div>
        }
        <div className="absolute top-3 left-3">
          <Badge status={conf.status} label={statusLabels[conf.status]} />
        </div>
        {conf.is_free && <div className="absolute top-3 right-3"><Badge status="free" label="Miễn phí" /></div>}
      </div>
      <div className="p-5">
        <h3 className="font-semibold text-gray-800 mb-1 line-clamp-2 group-hover:text-primary-600 transition-colors">
          {conf.title}
        </h3>
        <p className="text-xs text-gray-500 mb-3 line-clamp-2">{truncate(conf.description?.replace(/<[^>]*>/g,''), 80)}</p>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(conf.start_date)}</span>
          <span className="font-semibold text-primary-600">
            {conf.is_free ? 'Miễn phí' : formatCurrency(conf.ticketTypes?.[0]?.price || 0)}
          </span>
        </div>
      </div>
    </Link>
  );
}
