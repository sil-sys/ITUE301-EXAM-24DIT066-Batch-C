const Doctor = require('../models/Doctor');
const cache = require('../services/cache');

const DOCTORS_CACHE_KEY = 'doctors:all';

exports.listDoctors = async (_req, res, next) => {
  try {
    const cached = cache.get(DOCTORS_CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, doctors: cached });
    }
    const doctors = await Doctor.find().select('name specialization consultationFee isAvailable');
    cache.set(DOCTORS_CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');
    return res.json({ success: true, doctors });
  } catch (error) { next(error); }
};

exports.updateDoctor = async (req, res, next) => {
  try {
    const { isAvailable } = req.body;
    if (typeof isAvailable !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isAvailable must be a boolean' });
    }
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id, { isAvailable }, { new: true, runValidators: true }
    ).select('name specialization consultationFee isAvailable');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    cache.del(DOCTORS_CACHE_KEY);
    return res.json({ success: true, doctor, message: 'Doctor availability updated; cache invalidated' });
  } catch (error) { next(error); }
};
