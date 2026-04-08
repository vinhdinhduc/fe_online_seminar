import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import { LayoutDashboard, Users, Calendar, Settings, ArrowLeft, LogOut, Shield, QrCode } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../../features/auth/authSlice';
import clsx from 'clsx';

const navItems = [
  { to: '/admin/dashboard',   icon: LayoutDashboard, label: 'Tổng quan' },
  { to: '/admin/users',       icon: Users,           label: 'Người dùng' },
  { to: '/admin/conferences', icon: Calendar,        label: 'Hội thảo' },
  { to: '/check-in',          icon: QrCode,          label: 'Check-in QR' },
];

export default function AdminLayout() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-64 shrink-0 bg-primary-900 text-white flex flex-col">
        <div className="p-6 border-b border-primary-700">
          <div className="flex items-center gap-2">
            <Shield size={20} className="text-primary-300" />
            <div>
              <p className="font-display font-bold text-white text-base">OCMS Admin</p>
              <p className="text-xs text-primary-400">Quản trị hệ thống</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                isActive ? 'bg-primary-700 text-white' : 'text-primary-300 hover:bg-primary-800 hover:text-white'
              )}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-primary-700">
          <div className="flex items-center gap-3 p-2 mb-2">
            <Avatar src={user?.avatar_url} name={user?.full_name} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.full_name}</p>
              <p className="text-xs text-primary-400">{user?.role}</p>
            </div>
          </div>
          <button onClick={() => navigate('/')} className="w-full flex items-center gap-2 px-4 py-2 text-xs text-primary-300 hover:text-white hover:bg-primary-800 rounded-lg transition-colors">
            <ArrowLeft size={14} /> Trang chủ
          </button>
          <button onClick={() => dispatch(logoutUser()).then(() => navigate('/login'))}
            className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors">
            <LogOut size={14} /> Đăng xuất
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="p-6 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
