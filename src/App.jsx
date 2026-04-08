import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentUser } from './features/auth/authSlice';
import PublicLayout from './components/layout/PublicLayout';
import AuthLayout from './components/layout/AuthLayout';
import OrganizerLayout from './components/layout/OrganizerLayout';
import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import PageSpinner from './components/common/PageSpinner';

// Lazy pages
const HomePage          = lazy(() => import('./pages/HomePage'));
const ConferenceDetail  = lazy(() => import('./pages/conferences/ConferenceDetail'));
const ConferenceList    = lazy(() => import('./pages/conferences/ConferenceList'));
const LoginPage         = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage      = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPassword    = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword     = lazy(() => import('./pages/auth/ResetPassword'));
const VerifyEmail       = lazy(() => import('./pages/auth/VerifyEmail'));
const MyRegistrations   = lazy(() => import('./pages/attendee/MyRegistrations'));
const MyCertificates    = lazy(() => import('./pages/attendee/MyCertificates'));
const NotificationsPage = lazy(() => import('./pages/attendee/NotificationsPage'));
const ProfilePage       = lazy(() => import('./pages/attendee/ProfilePage'));
const LiveSession       = lazy(() => import('./pages/live/LiveSession'));
const CheckInPage       = lazy(() => import('./pages/checkin/CheckInPage'));
const OrgDashboard      = lazy(() => import('./pages/organizer/OrgDashboard'));
const OrgConferences    = lazy(() => import('./pages/organizer/OrgConferences'));
const OrgConferenceForm = lazy(() => import('./pages/organizer/OrgConferenceForm'));
const OrgConferenceDetail = lazy(() => import('./pages/organizer/OrgConferenceDetail'));
const OrgRegistrations  = lazy(() => import('./pages/organizer/OrgRegistrations'));
const OrgSessions       = lazy(() => import('./pages/organizer/OrgSessions'));
const AdminDashboard    = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsers        = lazy(() => import('./pages/admin/AdminUsers'));
const AdminConferences  = lazy(() => import('./pages/admin/AdminConferences'));
const NotFound          = lazy(() => import('./pages/NotFound'));

export default function App() {
  const dispatch = useDispatch();
  const { initialized } = useSelector((s) => s.auth);

  useEffect(() => { dispatch(fetchCurrentUser()); }, [dispatch]);

  if (!initialized) return <PageSpinner />;

  return (
    <Suspense fallback={<PageSpinner />}>
      <Routes>
        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/"              element={<HomePage />} />
          <Route path="/conferences"   element={<ConferenceList />} />
          <Route path="/conferences/:slug" element={<ConferenceDetail />} />
        </Route>

        {/* Auth pages */}
        <Route element={<AuthLayout />}>
          <Route path="/login"           element={<LoginPage />} />
          <Route path="/register"        element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password"  element={<ResetPassword />} />
          <Route path="/verify-email"    element={<VerifyEmail />} />
        </Route>

        {/* Attendee / Auth */}
        <Route element={<ProtectedRoute />}>
          <Route element={<PublicLayout />}>
            <Route path="/my-registrations" element={<MyRegistrations />} />
            <Route path="/my-certificates"  element={<MyCertificates />} />
            <Route path="/notifications"    element={<NotificationsPage />} />
            <Route path="/profile"          element={<ProfilePage />} />
          </Route>
          <Route path="/live" element={<Navigate to="/my-registrations" replace />} />
          <Route path="/live/:sessionId" element={<LiveSession />} />
        </Route>

        {/* Organizer */}
        <Route element={<ProtectedRoute roles={['organizer', 'admin']} />}>
          <Route element={<OrganizerLayout />}>
            <Route path="/check-in" element={<CheckInPage />} />
            <Route path="/check-in/:ticketCode" element={<CheckInPage />} />
            <Route path="/organizer"                          element={<Navigate to="/organizer/dashboard" replace />} />
            <Route path="/organizer/dashboard"                element={<OrgDashboard />} />
            <Route path="/organizer/conferences"              element={<OrgConferences />} />
            <Route path="/organizer/conferences/new"          element={<OrgConferenceForm />} />
            <Route path="/organizer/conferences/:id"          element={<OrgConferenceDetail />} />
            <Route path="/organizer/conferences/:id/edit"     element={<OrgConferenceForm />} />
            <Route path="/organizer/conferences/:id/sessions" element={<OrgSessions />} />
            <Route path="/organizer/conferences/:id/registrations" element={<OrgRegistrations />} />
          </Route>
        </Route>

        {/* Admin */}
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route element={<OrganizerLayout />}>
            <Route path="/admin"              element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard"    element={<AdminDashboard />} />
            <Route path="/admin/users"        element={<AdminUsers />} />
            <Route path="/admin/conferences"  element={<AdminConferences />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
