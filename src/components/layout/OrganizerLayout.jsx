import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import {
  LayoutDashboard, Calendar, Users, BarChart3,
  ChevronRight, ArrowLeft, LogOut, QrCode
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../../features/auth/authSlice';
import clsx from 'clsx';

const organizerNavItems = [
  { to: '/organizer/dashboard',   icon: LayoutDashboard, label: 'Tổng quan' },
  { to: '/organizer/conferences', icon: Calendar,        label: 'Hội thảo (Ban tổ chức)' },
  { to: '/check-in',              icon: QrCode,          label: 'Check-in QR' },
];

const adminNavItems = [
  { to: '/admin/dashboard',   icon: LayoutDashboard, label: 'Tổng quan (Admin)' },
  { to: '/admin/users',       icon: Users,           label: 'Người dùng' },
  { to: '/admin/conferences', icon: Calendar,        label: 'Hội thảo (Admin)' },
];

export default function OrganizerLayout() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-white border-r border-gray-100 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isAdmin ? 'bg-indigo-600' : 'bg-primary-500'}`}>
              <span className="text-white font-bold text-sm">O</span>
            </div>
            <div>
              <p className={`font-display font-bold text-base leading-none ${isAdmin ? 'text-indigo-600' : 'text-primary-600'}`}>
                {isAdmin ? 'OCMS Admin' : 'OCMS'}
              </p>
              <p className="text-xs text-gray-400">{isAdmin ? 'Quản trị hệ thống' : 'Ban tổ chức'}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {(!isAdmin || isAdmin) && organizerNavItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => clsx(isActive ? 'nav-item-active' : 'nav-item-idle')}>
              <Icon size={18} />
              <span>{label}</span>
              <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100" />
            </NavLink>
          ))}

          {isAdmin && (
            <div className="pt-4 mt-4 border-t border-gray-100">
              <p className="px-3 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Quản trị viên</p>
              {adminNavItems.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to}
                  className={({ isActive }) => clsx(isActive ? 'nav-item-active text-indigo-600 bg-indigo-50 border-indigo-100' : 'nav-item-idle')}>
                  <Icon size={18} />
                  <span>{label}</span>
                  <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100" />
                </NavLink>
              ))}
            </div>
          )}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50">
            <Avatar src={user?.avatar_url} name={user?.full_name} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{user?.full_name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <div className="mt-2 space-y-1">
            <button onClick={() => navigate('/')}
              className="w-full nav-item-idle text-xs">
              <ArrowLeft size={14} /> Trang chủ
            </button>
            <button onClick={() => dispatch(logoutUser()).then(() => navigate('/login'))}
              className="w-full nav-item-idle text-xs text-red-500 hover:bg-red-50">
              <LogOut size={14} /> Đăng xuất
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="p-6 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
