const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30'
];
const VISIT_TYPES = ['in-person', 'video'];
const APPOINTMENT_STATUSES = [
  'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'
];
const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

function calculateFee(consultationFee, visitType) {
  return visitType === 'video'
    ? Math.round(consultationFee * 0.8)
    : consultationFee;
}

module.exports = {
  TIME_SLOTS, VISIT_TYPES, APPOINTMENT_STATUSES, STATUS_FLOW, calculateFee
};
