import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/appointments/my', { token });
        if (active) setAppointments(data.appointments || []);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (active) setError('Unable to load your appointments. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [token, logout, navigate]);

  const filtered = useMemo(() => appointments.filter(item =>
    (status === 'All' || item.status === status) &&
    (type === 'All' || item.visitType === type)
  ), [appointments, status, type]);

  async function cancel(appointmentNo) {
    const target = appointments.find(item => item.appointmentNo === appointmentNo);
    if (!target) return;
    try {
      const result = await apiRequest(`/appointments/${target._id}/cancel`, { method: 'PATCH', token });
      setAppointments(current => current.map(item => item._id === target._id ? result.appointment : item));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page-wrap">
      <div className="page-heading">
        <div><p className="eyebrow">YOUR VISITS</p><h1>My appointments</h1><p className="muted">Track upcoming and previous clinic visits.</p></div>
        <div className="heading-icon">▤</div>
      </div>
      <section className="filter-bar">
        <label>Status
          <select value={status} onChange={event => setStatus(event.target.value)}>
            {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={type} onChange={event => setType(event.target.value)}>
            {['All', 'in-person', 'video'].map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        <span className="result-count">{filtered.length} appointment{filtered.length === 1 ? '' : 's'}</span>
      </section>
      {loading ? <div className="panel empty-state">Loading your appointments…</div>
        : error ? <div className="alert error">{error}</div>
        : filtered.length === 0 ? <div className="panel empty-state"><div className="empty-icon">♡</div><h3>No appointments found</h3><p className="muted">Try changing the filters or book a new visit.</p></div>
        : <div className="appointment-grid">{filtered.map(item => (
          <AppointmentCard key={item._id} appointmentNo={item.appointmentNo}
            doctorName={item.doctorId?.name} date={item.date} timeSlot={item.timeSlot}
            visitType={item.visitType} status={item.status} fee={item.fee} onCancel={cancel} />
        ))}</div>}
    </main>
  );
}
