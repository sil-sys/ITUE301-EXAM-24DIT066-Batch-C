import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/doctors').then(data => setDoctors(data.doctors || [])).catch(err => setError(err.message));
  }, []);

  async function toggleAvailability(doctor) {
    try {
      const result = await apiRequest(`/doctors/${doctor._id}`, {
        method: 'PATCH', token, body: { isAvailable: !doctor.isAvailable }
      });
      setDoctors(current => current.map(item => item._id === doctor._id ? result.doctor : item));
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="page-wrap">
      <div className="page-heading"><div><p className="eyebrow">CLINIC OPERATIONS</p><h1>Doctor panel</h1><p className="muted">Manage your availability.</p></div></div>
      <section className="panel">
        <h2>Availability tools</h2>
        <p className="muted">This is the lazy-loaded doctor workspace. Appointment status updates can be added here.</p>
        {error && <p className="alert error">{error}</p>}
        <div className="doctor-list">{doctors.map(doctor => <div className="doctor-row" key={doctor._id}>
          <div><strong>{doctor.name}</strong><span>{doctor.specialization}</span></div>
          <button className={`button ${doctor.isAvailable ? 'button-quiet' : 'button-primary'}`} onClick={() => toggleAvailability(doctor)}>
            {doctor.isAvailable ? 'Mark unavailable' : 'Mark available'}
          </button>
        </div>)}</div>
      </section>
    </main>
  );
}
