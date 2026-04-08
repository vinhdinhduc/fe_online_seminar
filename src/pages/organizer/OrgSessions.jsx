import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { sessionAPI } from '../../services/api';
import { formatDate } from '../../utils';
import { toVietnameseSessionType, toVietnameseSessionStatus } from '../../constants/display';
import Badge from '../../components/common/Badge';
import './OrgSessions.css';

export default function OrgSessions() {
  const { id } = useParams();
  const { data: sessions, isLoading } = useQuery({
    queryKey: ['sessions', id],
    queryFn: () => sessionAPI.getByConference(id).then((r) => r.data.data),
  });

  return (
    <div className="org-sessions-page space-y-4">
      <h1 className="page-title">Phiên hội thảo</h1>
      {isLoading ? <div className="skeleton h-40 rounded-xl" /> : (
        <div className="space-y-3">
          {sessions?.map((s) => (
            <div key={s.id} className="card p-4 flex items-center gap-4">
              <div className="text-center shrink-0 w-16">
                <p className="text-xs text-gray-400">{formatDate(s.start_time, 'dd/MM')}</p>
                <p className="font-bold text-primary-600">{formatDate(s.start_time, 'HH:mm')}</p>
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm text-gray-800">{s.title}</p>
                <p className="text-xs text-gray-500">{toVietnameseSessionType(s.session_type)} {s.track ? `· ${s.track}` : ''}</p>
              </div>
              <Badge status={s.status} label={toVietnameseSessionStatus(s.status)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
