import { useMemo, useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { registrationAPI } from '../../services/api';
import { formatDateTime, registrationStatusLabels } from '../../utils';
import { QrCode, CheckCircle2, AlertTriangle, ArrowLeft, Ticket, Camera, Keyboard } from 'lucide-react';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';
import { Html5QrcodeScanner } from 'html5-qrcode';
import './CheckInPage.css';

export default function CheckInPage() {
  const navigate = useNavigate();
  const { ticketCode: ticketCodeParam } = useParams();
  const [searchParams] = useSearchParams();

  const [ticketCode, setTicketCode] = useState(ticketCodeParam || '');
  const [conferenceId, setConferenceId] = useState(searchParams.get('conference') || '');
  const [result, setResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef(null);

  const mutation = useMutation({
    mutationFn: ({ code, conference }) => registrationAPI.checkInByCode(code, conference || undefined),
    onSuccess: (res) => {
      const data = res.data.data;
      setResult(data);
      if (data.alreadyCheckedIn) {
        toast('Vé đã được check-in trước đó', { icon: '⚠️' });
      } else {
        toast.success('Check-in thành công');
      }
      setIsScanning(false);
    },
    onError: (e) => {
      setResult(null);
      toast.error(e.response?.data?.message || 'Check-in thất bại');
      // allow scan again after a few seconds if they failed by scanning
    },
  });

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(console.error);
      scannerRef.current = null;
    }
  };

  useEffect(() => {
    if (isScanning && !scannerRef.current) {
      scannerRef.current = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
        /* verbose= */ false
      );
      scannerRef.current.render((decodedText) => {
        // Stop scanner after success read
        stopScanner();
        
        let code = decodedText;
        let conf = conferenceId;

        // Try extracting if URL
        try {
          const url = new URL(decodedText);
          const parts = url.pathname.split('/');
          const c = parts.pop();
          if (c && url.pathname.includes('/check-in/')) {
            code = c;
            conf = url.searchParams.get('conference') || conferenceId;
          }
        } catch (e) {
          // not a url, use direct
        }

        setTicketCode(code);
        setConferenceId(conf);
        mutation.mutate({ code, conference: conf });

      }, (err) => {
        // ignore errors for each frame
      });
    }

    return () => { stopScanner(); };
  }, [isScanning]);

  const submit = () => {
    const code = ticketCode.trim();
    if (!code) {
      toast.error('Vui lòng nhập mã vé');
      return;
    }
    mutation.mutate({ code, conference: conferenceId.trim() });
  };

  const registration = result?.registration;

  return (
    <div className="check-in-page section py-8 max-w-3xl mx-auto">
      <div className="check-in-page__header">
        <button onClick={() => navigate(-1)} className="btn-ghost btn-sm">
          <ArrowLeft size={16} /> Quay lại
        </button>
        <h1 className="page-title mt-3 flex items-center justify-between">
          <span>Check-in tham dự</span>
        </h1>
        <p className="text-gray-500 text-sm mt-1">Quét QR hoặc nhập mã vé để xác nhận người tham dự.</p>
      </div>

      <div className="mt-6 flex bg-gray-100 p-1 rounded-lg w-fit mb-4">
        <button 
          onClick={() => setIsScanning(true)} 
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${isScanning ? 'bg-white shadow-sm text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <Camera size={16} /> Quét QR
        </button>
        <button 
          onClick={() => setIsScanning(false)} 
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${!isScanning ? 'bg-white shadow-sm text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <Keyboard size={16} /> Nhập thủ công
        </button>
      </div>

      <div className="check-in-page__form card p-5 space-y-4 relative overflow-hidden">
        {isScanning ? (
          <div>
            <div id="reader" className="w-full mx-auto max-w-md rounded-xl overflow-hidden bg-black/5" />
            <p className="text-center text-sm text-gray-500 mt-4">Hướng camera vào mã QR để quét tự động</p>
          </div>
        ) : (
          <>
            <div>
              <label className="label">Mã vé</label>
              <div className="relative">
                <Ticket size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={ticketCode}
                  onChange={(e) => setTicketCode(e.target.value)}
                  className="input pl-10"
                  placeholder="VD: TKT-XXXXX"
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                />
              </div>
            </div>

            <div>
              <label className="label">Conference ID (tuỳ chọn)</label>
              <input
                type="text"
                value={conferenceId}
                onChange={(e) => setConferenceId(e.target.value)}
                className="input"
                placeholder="Tự điền nếu scan từ QR có conference"
              />
            </div>

            <button onClick={submit} disabled={mutation.isPending} className="btn-primary w-full sm:w-auto">
              <QrCode size={16} /> {mutation.isPending ? 'Đang xử lý...' : 'Xác nhận check-in'}
            </button>
          </>
        )}
      </div>

      {registration && (
        <div className="check-in-page__result card p-5 mt-5 animate-fade-in">
          <div className="flex items-center gap-2 mb-4 p-3 rounded-lg bg-gray-50 border border-gray-100">
            {result.alreadyCheckedIn ? (
              <AlertTriangle size={20} className="text-yellow-500" />
            ) : (
              <CheckCircle2 size={20} className="text-green-500" />
            )}
            <div>
              <p className="font-bold text-gray-800">
                {result.alreadyCheckedIn ? 'Vé đã check-in trước đó' : 'Check-in thành công'}
              </p>
              <p className="text-xs text-gray-500">{formatDateTime(registration.checked_in_at || registration.updated_at)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm mt-4">
            <Info label="Mã vé" value={registration.ticket_code} mono />
            <Info label="Người tham dự" value={registration.user?.full_name} />
            <Info label="Email" value={registration.user?.email} />
            <Info label="Hội thảo" value={registration.conference?.title} />
            <Info label="Loại vé" value={registration.ticketType?.name} />
            <div>
              <p className="text-xs text-gray-500 mb-1">Trạng thái</p>
              <Badge status={registration.status} label={registrationStatusLabels[registration.status] || registration.status} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Info({ label, value, mono = false }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`text-sm text-gray-800 font-medium ${mono ? 'font-mono' : ''}`}>{value || '—'}</p>
    </div>
  );
}
