import { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { loginUser, clearError } from '../../features/auth/authSlice';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import './LoginPage.css';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, user } = useSelector((s) => s.auth);
  const [showPw, setShowPw] = useState(false);
  const from = location.state?.from?.pathname || '/';

  const { register, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => { if (user) navigate(from, { replace: true }); }, [user]);
  useEffect(() => { return () => dispatch(clearError()); }, []);

  const onSubmit = async (data) => {
    const result = await dispatch(loginUser(data));
    if (loginUser.fulfilled.match(result)) {
      toast.success('Đăng nhập thành công!');
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="login-page">
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-gray-800 mb-1">Chào mừng trở lại!</h1>
        <p className="text-gray-500 text-sm">Đăng nhập để tiếp tục với OCMS</p>
      </div>

      {error && (
        <div className="login-page__error mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="email" placeholder="email@example.com"
              className={`input pl-10 ${errors.email ? 'border-red-300' : ''}`}
              {...register('email', { required: 'Email là bắt buộc', pattern: { value: /^[^@]+@[^@]+\.[^@]+$/, message: 'Email không hợp lệ' } })} />
          </div>
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="label mb-0">Mật khẩu</label>
            <Link to="/forgot-password" className="text-xs text-primary-600 hover:underline">Quên mật khẩu?</Link>
          </div>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type={showPw ? 'text' : 'password'} placeholder="••••••••"
              className={`input pl-10 pr-10 ${errors.password ? 'border-red-300' : ''}`}
              {...register('password', { required: 'Mật khẩu là bắt buộc' })} />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="form-error">{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={loading} className="login-page__submit btn-primary w-full justify-center py-3 mt-2">
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="text-primary-600 font-semibold hover:underline">Đăng ký ngay</Link>
      </p>
    </div>
  );
}
