import { useSelector } from 'react-redux';
import { selectUser, selectIsAuth, selectRole } from '../features/auth/authSlice';

export function useAuth() {
  const user    = useSelector(selectUser);
  const isAuth  = useSelector(selectIsAuth);
  const role    = useSelector(selectRole);

  return {
    user,
    isAuth,
    role,
    isAdmin:     role === 'admin',
    isOrganizer: role === 'organizer' || role === 'admin',
    isSpeaker:   role === 'speaker',
    isAttendee:  role === 'attendee',
  };
}
