import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { authAPI } from '../../services/api';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import './ForgotPassword.css';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async ({ email }) => {
    setLoading(true);
    try {
      await authAPI.forgotPassword(email);
      setSent(true);
    } catch { toast.error('Có lỗi xảy ra'); }
    finally { setLoading(false); }
  };

  if (sent) return (
    <div className="forgot-password-page forgot-password-page__success text-center">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <CheckCircle size={32} className="text-green-500" />
      </div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">Email đã được gửi!</h2>
      <p className="text-gray-500 text-sm mb-6">Kiểm tra hộp thư của bạn để đặt lại mật khẩu.</p>
      <Link to="/login" className="btn-primary">Quay lại đăng nhập</Link>
    </div>
  );

  return (
    <div className="forgot-password-page">
      <Link to="/login" className="forgot-password-page__back-link flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft size={16} /> Quay lại đăng nhập
      </Link>
      <h1 className="text-2xl font-display font-bold text-gray-800 mb-1">Quên mật khẩu?</h1>
      <p className="text-gray-500 text-sm mb-6">Nhập email để nhận link đặt lại mật khẩu</p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="email" placeholder="email@example.com" className={`input pl-10 ${errors.email ? 'border-red-300' : ''}`}
              {...register('email', { required: 'Email là bắt buộc' })} />
          </div>
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
          {loading ? 'Đang gửi...' : 'Gửi link đặt lại'}
        </button>
      </form>
    </div>
  );
}
