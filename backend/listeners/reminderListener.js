const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async payload => {
  const started = new Date().toISOString();
  console.log(`[REMINDER] start ${started} appointment=${payload.appointmentNo}`);
  try {
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(
      `[REMINDER] done ${new Date().toISOString()} appointment=${payload.appointmentNo} ` +
      `doctor=${payload.doctorName} date=${payload.date} slot=${payload.timeSlot}`
    );
  } catch (error) {
    console.error('[REMINDER] failed', error.message);
  }
});
