import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { registerUser, clearError } from '../../features/auth/authSlice';
import { Eye, EyeOff, User, Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import './RegisterPage.css';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector((s) => s.auth);
  const [showPw, setShowPw] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { role: 'attendee' } });

  useEffect(() => { if (user) navigate('/'); }, [user]);
  useEffect(() => { return () => dispatch(clearError()); }, []);

  const onSubmit = async (data) => {
    const result = await dispatch(registerUser({ email: data.email, password: data.password, full_name: data.full_name, role: data.role }));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Đăng ký thành công! Kiểm tra email để xác thực.');
      navigate('/');
    }
  };

  const roles = [
    { value: 'attendee', label: 'Người tham dự', desc: 'Tham gia hội thảo, nhận chứng chỉ' },
    { value: 'organizer', label: 'Ban tổ chức', desc: 'Tạo và quản lý hội thảo' },
    { value: 'speaker', label: 'Diễn giả', desc: 'Tham gia trình bày tại hội thảo' },
  ];

  return (
    <div className="register-page">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-gray-800 mb-1">Tạo tài khoản</h1>
        <p className="text-gray-500 text-sm">Tham gia cộng đồng hội thảo trực tuyến</p>
      </div>

      {error && <div className="register-page__error mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">Họ và tên</label>
          <div className="relative">
            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Nguyễn Văn A" className={`input pl-10 ${errors.full_name ? 'border-red-300' : ''}`}
              {...register('full_name', { required: 'Tên là bắt buộc', minLength: { value: 2, message: 'Tên ít nhất 2 ký tự' } })} />
          </div>
          {errors.full_name && <p className="form-error">{errors.full_name.message}</p>}
        </div>

        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="email" placeholder="email@example.com" className={`input pl-10 ${errors.email ? 'border-red-300' : ''}`}
              {...register('email', { required: 'Email là bắt buộc', pattern: { value: /^[^@]+@[^@]+\.[^@]+$/, message: 'Email không hợp lệ' } })} />
          </div>
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>

        <div>
          <label className="label">Mật khẩu</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type={showPw ? 'text' : 'password'} placeholder="Tối thiểu 6 ký tự" className={`input pl-10 pr-10 ${errors.password ? 'border-red-300' : ''}`}
              {...register('password', { required: 'Mật khẩu là bắt buộc', minLength: { value: 6, message: 'Ít nhất 6 ký tự' } })} />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="form-error">{errors.password.message}</p>}
        </div>

        <div>
          <label className="label">Vai trò</label>
          <div className="grid grid-cols-3 gap-2">
            {roles.map((r) => (
              <label key={r.value} className={`register-page__role-option relative flex flex-col p-3 rounded-xl border-2 cursor-pointer transition-all ${watch('role') === r.value ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-primary-200'}`}>
                <input type="radio" value={r.value} {...register('role')} className="sr-only" />
                <span className="font-semibold text-xs text-gray-800">{r.label}</span>
                <span className="text-[11px] text-gray-500 mt-0.5">{r.desc}</span>
              </label>
            ))}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
          {loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-gray-500">
        Đã có tài khoản? <Link to="/login" className="text-primary-600 font-semibold hover:underline">Đăng nhập</Link>
      </p>
    </div>
  );
}
