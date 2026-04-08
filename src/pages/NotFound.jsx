import { Link } from 'react-router-dom';
import './NotFound.css';

export default function NotFound() {
  return (
    <div className="not-found-page min-h-screen flex items-center justify-center bg-surface-50">
      <div className="not-found-page__content text-center">
        <p className="text-8xl font-display font-bold text-primary-100 mb-4">404</p>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Trang không tồn tại</h1>
        <p className="text-gray-500 mb-8">Trang bạn tìm kiếm không tồn tại hoặc đã bị xóa.</p>
        <Link to="/" className="btn-primary">Về trang chủ</Link>
      </div>
    </div>
  );
}
