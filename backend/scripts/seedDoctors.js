require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');

async function seed() {
  try {
    await connectDB();
    const doctors = [
      { name: 'Dr. Asha Mehta', specialization: 'Cardiology', consultationFee: 700, isAvailable: true },
      { name: 'Dr. Rohan Patel', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
      { name: 'Dr. Neha Shah', specialization: 'Pediatrics', consultationFee: 600, isAvailable: false }
    ];
    for (const doctor of doctors) {
      const existing = await Doctor.findOne({ name: doctor.name });
      if (existing) {
        await Doctor.updateOne({ _id: existing._id }, doctor);
      } else {
        await Doctor.create(doctor);
      }
    }
    console.log('[SEED] Doctors ready:');
    const result = await Doctor.find().select('name specialization consultationFee isAvailable');
    result.forEach(item => console.log(`${item._id} | ${item.name} | available=${item.isAvailable}`));
  } catch (error) {
    console.error('[SEED] Failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
seed();
