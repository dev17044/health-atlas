const User = require('../modules/User');
const AccessRequest = require('../modules/AccessRequest');

async function checkAccess(req, res, next) {
  const patient = await User.findOne({ patientId: req.params.patientId, role: 'patient' });
  if (!patient) return res.status(404).json({ message: 'Patient not found' });

  const access = await AccessRequest.findOne({
    doctor: req.user._id,
    patient: patient._id,
    status: 'approved',
  });
  if (!access) return res.status(403).json({ message: 'No access to this patient' });

  req.patient = patient;
  next();
}

module.exports = checkAccess;
