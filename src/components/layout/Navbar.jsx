import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { logoutUser } from '../../features/auth/authSlice';
import { notificationAPI } from '../../services/api';
import Avatar from '../common/Avatar';
import { Bell, ChevronDown, LogOut, User, LayoutDashboard, Shield, Menu, X } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';

export default function Navbar() {
  const { user, isAuth, isOrganizer, isAdmin } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: unreadData } = useQuery({
    queryKey: ['notification-unread'],
    queryFn: () => notificationAPI.getUnread().then((r) => r.data.data),
    enabled: isAuth,
    refetchInterval: 60000,
  });

  const unreadCount = unreadData?.count || 0;

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success('Đã đăng xuất');
    navigate('/');
    setMenuOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Trang chủ' },
    { to: '/conferences', label: 'Hội thảo' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="section">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">O</span>
            </div>
            <span className="font-display font-bold text-primary-600 text-lg hidden sm:block">OCMS</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to}
                className={clsx('px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                  location.pathname === l.to ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100')}>
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {isAuth ? (
              <>
                {/* Notifications */}
                <Link to="/notifications" className="p-2 rounded-lg hover:bg-gray-100 relative">
                  <Bell size={20} className="text-gray-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* User dropdown */}
                <div className="relative">
                  <button onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 transition-colors">
                    <Avatar src={user.avatar_url} name={user.full_name} size="sm" />
                    <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[120px] truncate">{user.full_name}</span>
                    <ChevronDown size={14} className="text-gray-500 hidden sm:block" />
                  </button>

                  {menuOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                      <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-elevated border border-gray-100 z-20 py-2 animate-fade-in">
                        <div className="px-4 py-2 border-b border-gray-100 mb-1">
                          <p className="font-semibold text-sm text-gray-800 truncate">{user.full_name}</p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                        <DropItem icon={User}  label="Hồ sơ"     to="/profile"           onClick={() => setMenuOpen(false)} />
                        <DropItem icon={LayoutDashboard} label="Đăng ký của tôi" to="/my-registrations" onClick={() => setMenuOpen(false)} />
                        {isOrganizer && <DropItem icon={LayoutDashboard} label="Quản lý hội thảo" to="/organizer/dashboard" onClick={() => setMenuOpen(false)} />}
                        {isAdmin && <DropItem icon={Shield} label="Quản trị" to="/admin/dashboard" onClick={() => setMenuOpen(false)} />}
                        <hr className="my-1 border-gray-100" />
                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                          <LogOut size={16} /> Đăng xuất
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden sm:flex gap-2">
                <Link to="/login" className="btn-ghost text-sm">Đăng nhập</Link>
                <Link to="/register" className="btn-primary text-sm">Đăng ký</Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button className="md:hidden p-2 rounded-lg hover:bg-gray-100" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-100 py-3 space-y-1 animate-fade-in">
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
                className="block px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100">
                {l.label}
              </Link>
            ))}
            {!isAuth && (
              <div className="flex gap-2 px-4 pt-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1 justify-center">Đăng nhập</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1 justify-center">Đăng ký</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

function DropItem({ icon: Icon, label, to, onClick }) {
  return (
    <Link to={to} onClick={onClick}
      className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
      <Icon size={16} className="text-gray-400" /> {label}
    </Link>
  );
}
