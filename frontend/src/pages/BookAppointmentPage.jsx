import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctorId: '', date: '', timeSlot: '09:00', visitType: 'in-person' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then(data => { if (active) setDoctors(data.doctors || []); })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const selectedDoctor = doctors.find(doctor => doctor._id === form.doctorId);
  // Derived during render as required; do not store payable fee in state.
  const payableFee = useMemo(() => {
    if (!selectedDoctor) return 0;
    return form.visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee;
  }, [selectedDoctor, form.visitType]);

  function update(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const result = await apiRequest('/appointments', { method: 'POST', token, body: form });
      setMessage(`Appointment booked successfully. Your appointment number is ${result.appointment.appointmentNo}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page-wrap">
      <div className="page-heading">
        <div><p className="eyebrow">PLAN YOUR VISIT</p><h1>Book an appointment</h1><p className="muted">Choose a specialist and a time that works for you.</p></div>
        <div className="heading-icon">＋</div>
      </div>
      <section className="panel booking-panel">
        {loading ? <p>Loading doctors…</p> : (
          <form className="form-grid" onSubmit={submit}>
            <label className="span-2">Select doctor
              <select name="doctorId" value={form.doctorId} onChange={update} required>
                <option value="">Choose a doctor</option>
                {doctors.map(doctor => <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
                  {doctor.name} · {doctor.specialization} · ₹{doctor.consultationFee}{doctor.isAvailable ? '' : ' (Unavailable)'}
                </option>)}
              </select>
            </label>
            <label>Date<input type="date" name="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={update} required /></label>
            <label>Time slot<select name="timeSlot" value={form.timeSlot} onChange={update}>{slots.map(slot => <option key={slot}>{slot}</option>)}</select></label>
            <label className="span-2">Visit type
              <div className="choice-row">
                <label className={`choice ${form.visitType === 'in-person' ? 'selected' : ''}`}><input type="radio" name="visitType" value="in-person" checked={form.visitType === 'in-person'} onChange={update} /> In-person</label>
                <label className={`choice ${form.visitType === 'video' ? 'selected' : ''}`}><input type="radio" name="visitType" value="video" checked={form.visitType === 'video'} onChange={update} /> Video consultation</label>
              </div>
            </label>
            <div className="fee-summary span-2"><span>Payable fee</span><strong>₹{payableFee}</strong><small>{form.visitType === 'video' ? 'Video visits are charged at 80% of the consultation fee.' : 'Standard consultation fee.'}</small></div>
            {error && <p className="alert error span-2">{error}</p>}
            {message && <p className="alert success span-2">{message}</p>}
            <button className="button button-primary span-2" disabled={!selectedDoctor || !selectedDoctor.isAvailable}>Confirm appointment</button>
          </form>
        )}
        {!loading && doctors.length === 0 && <p className="alert error">No doctors are available. Check the backend seed data.</p>}
      </section>
    </main>
  );
}
