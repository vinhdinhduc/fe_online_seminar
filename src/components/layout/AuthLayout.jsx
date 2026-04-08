import { Outlet, Link } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between bg-primary-600 p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="absolute rounded-full border border-white/20"
              style={{ width: `${(i+1)*120}px`, height: `${(i+1)*120}px`, top: '50%', left: '50%',
                transform: 'translate(-50%,-50%)' }} />
          ))}
        </div>
        <Link to="/" className="flex items-center gap-3 z-10">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-lg">O</span>
          </div>
          <span className="text-white font-display font-bold text-2xl">OCMS</span>
        </Link>
        <div className="z-10">
          <h2 className="text-3xl font-display font-bold text-white mb-4">
            Nền tảng hội thảo trực tuyến hàng đầu Việt Nam
          </h2>
          <p className="text-primary-200 leading-relaxed">
            Tạo, quản lý và tham gia hội thảo trực tuyến một cách chuyên nghiệp. Tích hợp thanh toán, Q&A, Poll và chứng chỉ tự động.
          </p>
          <div className="grid grid-cols-3 gap-4 mt-8">
            {[['500+','Hội thảo'],['50K+','Người dùng'],['98%','Hài lòng']].map(([n,l]) => (
              <div key={l} className="text-center">
                <div className="text-2xl font-bold text-white">{n}</div>
                <div className="text-xs text-primary-300 mt-1">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-primary-400 text-sm z-10">© 2025 OCMS Platform</p>
      </div>

      {/* Right panel */}
      <div className="flex flex-col justify-center px-6 py-12 lg:px-16 bg-surface-50">
        <div className="lg:hidden mb-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">O</span>
            </div>
            <span className="font-display font-bold text-primary-600 text-lg">OCMS</span>
          </Link>
        </div>
        <div className="max-w-md w-full mx-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
