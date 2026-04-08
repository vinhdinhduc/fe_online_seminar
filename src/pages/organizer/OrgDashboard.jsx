import { useQuery } from '@tanstack/react-query';
import { conferenceAPI } from '../../services/api';
import { Link } from 'react-router-dom';
import { Calendar, Users, TrendingUp, Plus, ArrowRight } from 'lucide-react';
import { formatDate, formatCurrency, statusLabels } from '../../utils';
import Badge from '../../components/common/Badge';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import './OrgDashboard.css';

export default function OrgDashboard() {
  const { data: confsData } = useQuery({
    queryKey: ['org-conferences'],
    queryFn: () => conferenceAPI.getMine({ limit: 5 }).then((r) => r.data),
  });

  const { data: statsData } = useQuery({
    queryKey: ['org-stats'],
    queryFn: () => conferenceAPI.getMyStats().then((r) => r.data.data),
  });

  const conferences = confsData?.data || [];
  const total = confsData?.pagination?.total || 0;

  const chartData = statsData?.monthly_registrations || [];

  return (
    <div className="org-dashboard-page space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Tổng quan</h1>
          <p className="text-gray-500 text-sm mt-0.5">Quản lý hội thảo của bạn</p>
        </div>
        <Link to="/organizer/conferences/new" className="btn-primary">
          <Plus size={18} /> Tạo hội thảo
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KPICard icon={Calendar} label="Tổng hội thảo" value={statsData?.total_conferences || 0} color="blue" />
        <KPICard icon={Users}    label="Tổng người tham dự" value={statsData?.total_registrations || 0} color="green" />
        <KPICard icon={TrendingUp} label="Doanh thu" value={formatCurrency(statsData?.total_revenue || 0)} color="orange" />
      </div>

      {/* Chart */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-800 mb-4">Đăng ký 6 tháng gần nhất</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData}>
            <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
            <Bar dataKey="count" fill="#2E75B6" radius={[4, 4, 0, 0]} name="Đăng ký" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent conferences */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Hội thảo gần đây</h2>
          <Link to="/organizer/conferences" className="text-sm text-primary-600 flex items-center gap-1 hover:underline">
            Xem tất cả <ArrowRight size={14} />
          </Link>
        </div>
        <div className="divide-y divide-gray-100">
          {conferences.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 text-sm mb-3">Bạn chưa có hội thảo nào</p>
              <Link to="/organizer/conferences/new" className="btn-primary btn-sm">Tạo hội thảo đầu tiên</Link>
            </div>
          ) : conferences.map((conf) => (
            <Link key={conf.id} to={`/organizer/conferences/${conf.id}`}
              className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
              <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center shrink-0">
                <Calendar size={18} className="text-primary-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-gray-800 truncate">{conf.title}</p>
                <p className="text-xs text-gray-500">{formatDate(conf.start_date)}</p>
              </div>
              <Badge status={conf.status} label={statusLabels[conf.status]} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function KPICard({ icon: Icon, label, value, color }) {
  const colors = { blue: 'bg-blue-50 text-blue-500', green: 'bg-green-50 text-green-500', orange: 'bg-orange-50 text-orange-500' };
  return (
    <div className="card p-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colors[color]}`}>
        <Icon size={20} />
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}
