import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import NavBar from './components/NavBar';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import './styles.css';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

function AppRoutes() {
  const { token, role } = useAuth();
  return (
    <BrowserRouter>
      <NavBar />
      <Routes>
        <Route path="/" element={token ? <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace /> : <LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/book" element={<BookAppointmentPage />} />
          <Route path="/my-appointments" element={<MyAppointmentsPage />} />
        </Route>
        <Route element={<ProtectedRoute roles={['doctor']} />}>
          <Route path="/doctor" element={<Suspense fallback={<main className="page-wrap"><div className="panel">Loading doctor tools…</div></main>}><DoctorPanel /></Suspense>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}
