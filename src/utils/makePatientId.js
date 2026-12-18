const User = require('../modules/User');

async function makePatientId() {
  while (true) {
    const id = 'HA' + Math.floor(100000 + Math.random() * 900000);
    const taken = await User.exists({ patientId: id });
    if (!taken) return id;
  }
}

module.exports = makePatientId;
