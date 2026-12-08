const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../constants/appointment');

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body || {};
  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'doctorId must be a valid MongoDB ObjectId' });
  }
  if (!date || Number.isNaN(Date.parse(date))) {
    return res.status(400).json({ success: false, message: 'A valid date is required' });
  }
  const parsedDate = new Date(date);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  parsedDate.setUTCHours(0, 0, 0, 0);
  if (parsedDate < today) {
    return res.status(400).json({ success: false, message: 'Appointment date cannot be in the past' });
  }
  if (!TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'Invalid timeSlot' });
  }
  if (!VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Invalid visitType' });
  }
  req.appointmentInput = { doctorId, date: parsedDate, timeSlot, visitType };
  next();
};
