import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-primary-900 text-primary-100 mt-auto">
      <div className="section py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-primary-400 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">O</span>
              </div>
              <span className="font-display font-bold text-white text-lg">OCMS</span>
            </div>
            <p className="text-sm text-primary-300 leading-relaxed max-w-xs">
              Nền tảng quản lý hội thảo trực tuyến toàn diện – từ tạo sự kiện đến cấp chứng chỉ.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3 text-sm">Khám phá</h4>
            <ul className="space-y-2 text-sm text-primary-300">
              <li><Link to="/conferences" className="hover:text-white transition-colors">Hội thảo</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Đăng ký</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3 text-sm">Liên hệ</h4>
            <ul className="space-y-2 text-sm text-primary-300">
              <li>support@ocms.com</li>
              <li>0123 456 789</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-primary-700 mt-8 pt-6 text-xs text-primary-400 text-center">
          © {new Date().getFullYear()} OCMS Platform. Bảo lưu mọi quyền.
        </div>
      </div>
    </footer>
  );
}
