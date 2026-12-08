const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');
const createAppointmentNumber = require('../utils/appointmentNumber');
const { calculateFee, STATUS_FLOW } = require('../constants/appointment');

exports.createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.appointmentInput;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist or is unavailable' });
    }
    const clash = await Appointment.findOne({
      doctorId, date, timeSlot, status: { $ne: 'cancelled' }
    });
    if (clash) {
      return res.status(409).json({ success: false, message: 'This doctor already has an appointment in that slot' });
    }
    const appointment = await Appointment.create({
      appointmentNo: createAppointmentNumber(),
      patientId: req.user.id,
      doctorId, date, timeSlot, visitType,
      fee: calculateFee(doctor.consultationFee, visitType),
      status: 'booked'
    });

    // Emit only after persistence. Listener work is asynchronous and is not awaited.
    setImmediate(() => {
      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: appointment.date.toISOString().slice(0, 10),
        timeSlot: appointment.timeSlot
      });
    });

    return res.status(201).json({ success: true, appointment });
  } catch (error) { next(error); }
};

exports.myAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');
    return res.json({ success: true, appointments });
  } catch (error) { next(error); }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You cannot cancel another patient appointment' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    return res.json({ success: true, appointment });
  } catch (error) { next(error); }
};

exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const currentIndex = STATUS_FLOW.indexOf((await Appointment.findById(req.params.id))?.status);
    if (currentIndex < 0) {
      const exists = await Appointment.findById(req.params.id);
      if (!exists) return res.status(404).json({ success: false, message: 'Appointment not found' });
      return res.status(400).json({ success: false, message: 'Cancelled appointments cannot progress' });
    }
    if (STATUS_FLOW[currentIndex + 1] !== status) {
      return res.status(400).json({ success: false, message: 'Status must move forward exactly one step' });
    }
    const appointment = await Appointment.findById(req.params.id);
    appointment.status = status;
    await appointment.save();
    return res.json({ success: true, appointment });
  } catch (error) { next(error); }
};
