const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey'
};

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB').format(date);
}

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel
}) {
  const color = statusColors[status] || 'grey';
  return (
    <article className="appointment-card">
      <div className="appointment-top">
        <span className="appointment-number">{appointmentNo}</span>
        <span className={`status-pill ${color}`}>{status}</span>
      </div>
      <h3>{doctorName || 'Doctor'}</h3>
      <div className="appointment-details">
        <span>📅 {formatDate(date)}</span>
        <span>◷ {timeSlot}</span>
        <span>₹{fee}</span>
      </div>
      <div className="appointment-bottom">
        {visitType === 'video' ? <span className="video-tag">VIDEO</span> : <span className="muted">IN-PERSON</span>}
        {status === 'booked' && <button className="button button-danger" onClick={() => onCancel?.(appointmentNo)}>Cancel</button>}
      </div>
    </article>
  );
}
