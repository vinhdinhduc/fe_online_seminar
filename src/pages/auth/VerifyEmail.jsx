import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import './VerifyEmail.css';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const token = params.get('token');
    if (!token) { setStatus('error'); return; }
    authAPI.verifyEmail(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, []);

  return (
    <div className="verify-email-page text-center">
      <div className="verify-email-page__content">
      {status === 'loading' && (
        <><Loader size={48} className="verify-email-page__icon text-primary-400 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Đang xác thực email...</p></>
      )}
      {status === 'success' && (
        <><div className="verify-email-page__icon w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={32} className="text-green-500" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Xác thực thành công!</h2>
        <p className="text-gray-500 text-sm mb-6">Email của bạn đã được xác thực.</p>
        <Link to="/login" className="btn-primary">Đăng nhập ngay</Link></>
      )}
      {status === 'error' && (
        <><div className="verify-email-page__icon w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <XCircle size={32} className="text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Link không hợp lệ</h2>
        <p className="text-gray-500 text-sm mb-6">Link đã hết hạn hoặc không đúng.</p>
        <Link to="/" className="btn-secondary">Về trang chủ</Link></>
      )}
      </div>
    </div>
  );
}
