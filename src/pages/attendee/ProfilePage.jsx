import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '../../hooks/useAuth';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { userAPI } from '../../services/api';
import { setUser } from '../../features/auth/authSlice';
import Avatar from '../../components/common/Avatar';
import { Camera, Save, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { getLabel, roleLabels } from '../../constants/display';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const [tab, setTab] = useState('profile');

  const { register, handleSubmit } = useForm({
    defaultValues: {
      full_name: user?.full_name || '',
      bio: user?.bio || '',
    },
  });

  const { register: regPw, handleSubmit: handlePw, reset: resetPw, formState: { errors: pwErrors } } = useForm();

  const profileMutation = useMutation({
    mutationFn: (d) => userAPI.updateProfile(d),
    onSuccess: (res) => { dispatch(setUser(res.data.data)); toast.success('Cập nhật thành công!'); },
    onError: () => toast.error('Lỗi cập nhật'),
  });

  const passwordMutation = useMutation({
    mutationFn: (d) => userAPI.changePassword(d),
    onSuccess: () => { toast.success('Đổi mật khẩu thành công!'); resetPw(); },
    onError: (e) => toast.error(e.response?.data?.message || 'Sai mật khẩu hiện tại'),
  });

  const avatarMutation = useMutation({
    mutationFn: (file) => userAPI.uploadAvatar(file),
    onSuccess: (res) => { dispatch(setUser(res.data.data)); toast.success('Cập nhật avatar!'); },
  });

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) avatarMutation.mutate(file);
  };

  return (
    <div className="profile-page section py-8 max-w-2xl mx-auto">
      <h1 className="page-title mb-6">Hồ sơ cá nhân</h1>

      {/* Avatar */}
      <div className="card p-6 mb-6 flex items-center gap-5">
        <div className="relative">
          <Avatar src={user?.avatar_url} name={user?.full_name} size="xl" />
          <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-600 transition-colors">
            <Camera size={13} className="text-white" />
            <input type="file" accept="image/*" className="sr-only" onChange={handleAvatarChange} />
          </label>
        </div>
        <div>
          <p className="font-bold text-gray-800">{user?.full_name}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <span className="badge bg-primary-100 text-primary-700 mt-1">{getLabel(roleLabels, user?.role, user?.role || 'Khong xac dinh')}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        {[{ k: 'profile', l: 'Thông tin' }, { k: 'password', l: 'Mật khẩu' }].map(({ k, l }) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-5 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === k ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form onSubmit={handleSubmit((d) => profileMutation.mutate(d))} className="card p-6 space-y-4">
          <div>
            <label className="label">Họ và tên</label>
            <input type="text" className="input" {...register('full_name', { required: true })} />
          </div>
          <div>
            <label className="label">Tiểu sử</label>
            <textarea rows={4} className="input resize-none" placeholder="Giới thiệu bản thân..." {...register('bio')} />
          </div>
          <button type="submit" disabled={profileMutation.isPending} className="btn-primary">
            <Save size={16} /> {profileMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </form>
      )}

      {tab === 'password' && (
        <form onSubmit={handlePw((d) => passwordMutation.mutate(d))} className="card p-6 space-y-4">
          <div>
            <label className="label">Mật khẩu hiện tại</label>
            <input type="password" className="input" {...regPw('currentPassword', { required: 'Bắt buộc' })} />
            {pwErrors.currentPassword && <p className="form-error">{pwErrors.currentPassword.message}</p>}
          </div>
          <div>
            <label className="label">Mật khẩu mới</label>
            <input type="password" className="input" {...regPw('newPassword', { required: true, minLength: { value: 6, message: 'Ít nhất 6 ký tự' } })} />
            {pwErrors.newPassword && <p className="form-error">{pwErrors.newPassword.message}</p>}
          </div>
          <button type="submit" disabled={passwordMutation.isPending} className="btn-primary">
            <Lock size={16} /> {passwordMutation.isPending ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
          </button>
        </form>
      )}
    </div>
  );
}
