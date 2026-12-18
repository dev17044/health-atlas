const User = require('../modules/User');

exports.getEmergencyInfo = async (req, res) => {
  const patient = await User.findOne({
    emergencyToken: req.params.token,
    emergencyEnabled: true,
  });
  if (!patient) return res.status(404).json({ message: 'Not found' });

  res.json({
    name: patient.name,
    bloodGroup: patient.bloodGroup,
    allergies: patient.allergies,
    medications: patient.medications,
    emergencyContact: patient.emergencyContact,
  });
};
