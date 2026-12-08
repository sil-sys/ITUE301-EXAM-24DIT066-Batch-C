const crypto = require('crypto');

module.exports = function createAppointmentNumber() {
  return `MS${Date.now()}${crypto.randomInt(1000, 10000)}`;
};
