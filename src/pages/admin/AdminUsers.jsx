import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userAPI } from '../../services/api';
import { Shield, ShieldOff, Search, Plus, Edit2, Trash2, X } from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import { formatDate, roleLabels } from '../../utils';
import toast from 'react-hot-toast';
import { useDebounce } from '../../hooks/useDebounce';
import './AdminUsers.css';

export default function AdminUsers() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const dSearch = useDebounce(search, 400);

  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, role, dSearch],
    queryFn: () => userAPI.getAll({ page, limit: 15, role: role || undefined, search: dSearch || undefined }).then((r) => r.data),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, is_active }) => userAPI.updateStatus(id, is_active),
    onSuccess: (_, { is_active }) => { toast.success(is_active ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản'); qc.invalidateQueries(['admin-users']); },
    onError: () => toast.error('Lỗi thao tác'),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => userAPI.updateRole(id, role),
    onSuccess: () => { toast.success('Đã cập nhật vai trò'); qc.invalidateQueries(['admin-users']); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => userAPI.delete(id),
    onSuccess: () => { toast.success('Đã xóa tài khoản'); qc.invalidateQueries(['admin-users']); },
    onError: (e) => toast.error(e.response?.data?.message || 'Xóa thất bại. Có thể tài khoản có dữ liệu liên quan.'),
  });

  const saveMutation = useMutation({
    mutationFn: (payload) => payload.id ? userAPI.update(payload.id, payload) : userAPI.create(payload),
    onSuccess: () => {
      toast.success(editUser ? 'Đã cập nhật' : 'Đã tạo tài khoản');
      setModalOpen(false);
      qc.invalidateQueries(['admin-users']);
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Lỗi lưu thông tin'),
  });

  const openAdd = () => { setEditUser(null); setModalOpen(true); };
  const openEdit = (u) => { setEditUser(u); setModalOpen(true); };
  const handleDelete = (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa thực sự tài khoản này?')) {
      deleteMutation.mutate(id);
    }
  };

  const users = data?.data || [];

  return (
    <div className="admin-users-page space-y-5 relative">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Quản lý người dùng</h1>
        <button onClick={openAdd} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
          <Plus size={16} /> Thêm người dùng
        </button>
      </div>

      <div className="card p-4 flex gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, email..." className="input pl-9" />
        </div>
        <select className="input w-44" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
          <option value="">Tất cả vai trò</option>
          {Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="divide-y">{[...Array(8)].map((_, i) => <div key={i} className="h-14 skeleton mx-4 my-2 rounded" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="table-header text-left px-6 py-3">Người dùng</th>
                  <th className="table-header text-left px-4 py-3">Vai trò</th>
                  <th className="table-header text-left px-4 py-3">Trạng thái</th>
                  <th className="table-header text-left px-4 py-3">Ngày tạo</th>
                  <th className="table-header px-6 py-3 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.id} className="table-row">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar src={u.avatar_url} name={u.full_name} size="sm" />
                        <div>
                          <p className="text-sm font-medium text-gray-800">{u.full_name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select value={u.role} onChange={(e) => roleMutation.mutate({ id: u.id, role: e.target.value })}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-700 focus:outline-none focus:border-primary-400">
                        {Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <Badge status={u.is_active ? 'confirmed' : 'cancelled'}
                        label={u.is_active ? 'Hoạt động' : 'Đã khóa'} />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(u.created_at)}</td>
                    <td className="px-6 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(u)}
                          className="p-1.5 rounded-lg text-primary-500 hover:bg-primary-50 transition-colors" title="Sửa">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => statusMutation.mutate({ id: u.id, is_active: !u.is_active })}
                          disabled={statusMutation.isPending}
                          className={`p-1.5 rounded-lg transition-colors ${u.is_active ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'}`}
                          title={u.is_active ? 'Khóa tài khoản' : 'Mở khóa'}>
                          {u.is_active ? <ShieldOff size={16} /> : <Shield size={16} />}
                        </button>
                        <button onClick={() => handleDelete(u.id)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors" title="Xóa vĩnh viễn">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data?.pagination && (
          <div className="px-6 py-4 border-t border-gray-100">
            <Pagination page={page} totalPages={data.pagination.totalPages} onChange={setPage} />
          </div>
        )}
      </div>

      {modalOpen && (
        <UserFormModal
          user={editUser}
          onClose={() => setModalOpen(false)}
          onSave={(payload) => saveMutation.mutate(payload)}
          isSaving={saveMutation.isPending}
        />
      )}
    </div>
  );
}

function UserFormModal({ user, onClose, onSave, isSaving }) {
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    password: '',
    role: user?.role || 'attendee',
    is_active: user !== null ? user.is_active : true,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.full_name || !formData.email) return toast.error('Vui lòng nhập tên và email');
    if (!user && !formData.password) return toast.error('Vui lòng nhập mật khẩu cho user mới');
    
    onSave({ ...formData, id: user?.id });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden animate-fade-in">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 text-lg">{user ? 'Chỉnh sửa tài khoản' : 'Thêm người dùng mới'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 focus:outline-none"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Họ và tên *</label>
            <input type="text" className="input" value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Email *</label>
            <input type="email" className="input" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
          </div>
          <div>
            <label className="label">Mật khẩu {user && <span className="text-xs text-orange-500 font-normal">(bỏ trống nếu không đổi)</span>}</label>
            <input type="password" className="input" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Vai trò</label>
              <select className="input" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                {Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            {user && (
              <div>
                <label className="label">Trạng thái</label>
                <select className="input" value={formData.is_active ? 'true' : 'false'} onChange={e => setFormData({ ...formData, is_active: e.target.value === 'true' })}>
                  <option value="true">Hoạt động</option>
                  <option value="false">Khóa</option>
                </select>
              </div>
            )}
          </div>
          <div className="pt-4 flex items-center gap-3 justify-end">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Hủy</button>
            <button type="submit" disabled={isSaving} className="btn-primary min-w-[100px] justify-center">
              {isSaving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
