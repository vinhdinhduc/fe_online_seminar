import { useQuery } from '@tanstack/react-query';
import { adminAPI } from '../../services/api';
import { Users, Calendar, BarChart3, Activity } from 'lucide-react';
import { formatCurrency, formatDate, statusLabels } from '../../utils';
import Badge from '../../components/common/Badge';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminAPI.getDashboard().then((r) => r.data.data),
  });

  const { data: health } = useQuery({
    queryKey: ['system-health'],
    queryFn: () => adminAPI.getHealth().then((r) => r.data.data),
    refetchInterval: 30000,
  });

  if (isLoading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}</div>
    </div>
  );

  const { stats, monthly_registrations, recent_conferences } = data || {};

  return (
    <div className="admin-dashboard-page space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Tổng quan hệ thống</h1>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${health?.database === 'connected' ? 'bg-green-400' : 'bg-red-400'}`} />
          <span className="text-xs text-gray-500">DB: {health?.database}</span>
          <div className={`w-2 h-2 rounded-full ml-2 ${health?.redis === 'connected' ? 'bg-green-400' : 'bg-red-400'}`} />
          <span className="text-xs text-gray-500">Redis: {health?.redis}</span>
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users,     label: 'Tổng người dùng', value: stats?.total_users,         color: 'text-blue-500',   bg: 'bg-blue-50' },
          { icon: Calendar,  label: 'Tổng hội thảo',   value: stats?.total_conferences,   color: 'text-violet-500', bg: 'bg-violet-50' },
          { icon: BarChart3, label: 'Đã đăng ký',       value: stats?.total_registrations, color: 'text-green-500',  bg: 'bg-green-50' },
          { icon: Activity,  label: 'Doanh thu',         value: formatCurrency(stats?.total_revenue || 0), color: 'text-orange-500', bg: 'bg-orange-50' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="card p-5">
            <div className={`w-10 h-10 ${bg} ${color} rounded-xl flex items-center justify-center mb-3`}><Icon size={20} /></div>
            <p className="text-2xl font-bold text-gray-800">{value ?? '—'}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Đăng ký theo tháng</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthly_registrations || []}>
              <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="count" fill="#2E75B6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Hội thảo gần đây</h3>
          <div className="space-y-3">
            {recent_conferences?.map((conf) => (
              <div key={conf.id} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center shrink-0">
                  <Calendar size={14} className="text-primary-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{conf.title}</p>
                  <p className="text-xs text-gray-500">{conf.organizer?.full_name}</p>
                </div>
                <Badge status={conf.status} label={statusLabels[conf.status]} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* System info */}
      {health && (
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Thông tin hệ thống</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><p className="text-gray-500 text-xs">Uptime</p><p className="font-medium">{Math.floor(health.uptime / 60)} phút</p></div>
            <div><p className="text-gray-500 text-xs">RSS Memory</p><p className="font-medium">{Math.round(health.memory?.rss / 1024 / 1024)} MB</p></div>
            <div><p className="text-gray-500 text-xs">Heap Used</p><p className="font-medium">{Math.round(health.memory?.heapUsed / 1024 / 1024)} MB</p></div>
            <div><p className="text-gray-500 text-xs">Cập nhật</p><p className="font-medium">{new Date(health.timestamp).toLocaleTimeString('vi-VN')}</p></div>
          </div>
        </div>
      )}
    </div>
  );
}
