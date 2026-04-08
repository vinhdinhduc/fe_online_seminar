import { useQuery } from '@tanstack/react-query';
import { userAPI } from '../../services/api';
import { Link } from 'react-router-dom';
import { Award, Download, Calendar } from 'lucide-react';
import { formatDate } from '../../utils';
import EmptyState from '../../components/common/EmptyState';
import './MyCertificates.css';

export default function MyCertificates() {
  const { data: certs, isLoading } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: () => userAPI.getMyCertificates().then((r) => r.data.data),
  });

  return (
    <div className="my-certificates-page section py-8">
      <h1 className="page-title mb-6">Chứng chỉ của tôi</h1>
      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-36 rounded-xl" />)}</div>
      ) : certs?.length === 0 ? (
        <EmptyState icon={Award} title="Chưa có chứng chỉ"
          description="Tham gia và hoàn thành hội thảo để nhận chứng chỉ"
          action={<Link to="/conferences" className="btn-primary">Tham gia hội thảo</Link>} />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {certs?.map((cert) => (
            <div key={cert.id} className="card p-5 flex gap-4">
              <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center shrink-0">
                <Award size={24} className="text-yellow-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-800 line-clamp-1">{cert.conference?.title}</p>
                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                  <Calendar size={11} /> {formatDate(cert.conference?.start_date)}
                </p>
                <p className="font-mono text-xs text-gray-400 mt-1">{cert.certificate_number}</p>
                {cert.pdf_url && (
                  <a href={cert.pdf_url} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-xs text-primary-600 font-medium hover:underline">
                    <Download size={12} /> Tải PDF
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
