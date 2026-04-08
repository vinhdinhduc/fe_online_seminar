import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { authAPI } from '../../services/api';
import { Lock, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import './ResetPassword.css';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async ({ newPassword }) => {
    setLoading(true);
    try {
      await authAPI.resetPassword({ token: params.get('token'), newPassword });
      toast.success('Mật khẩu đã được đặt lại thành công!');
      navigate('/login');
    } catch (e) { toast.error(e.response?.data?.message || 'Link không hợp lệ'); }
    finally { setLoading(false); }
  };

  return (
    <div className="reset-password-page">
      <h1 className="text-2xl font-display font-bold text-gray-800 mb-1">Đặt lại mật khẩu</h1>
      <p className="text-gray-500 text-sm mb-6">Nhập mật khẩu mới của bạn</p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">Mật khẩu mới</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type={showPw ? 'text' : 'password'} className="input pl-10 pr-10"
              {...register('newPassword', { required: true, minLength: { value: 6, message: 'Ít nhất 6 ký tự' } })} />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.newPassword && <p className="form-error">{errors.newPassword.message}</p>}
        </div>
        <button type="submit" disabled={loading} className="reset-password-page__submit btn-primary w-full justify-center py-3">
          {loading ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
        </button>
      </form>
    </div>
  );
}
