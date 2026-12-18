const User = require('../modules/User');
const AccessRequest = require('../modules/AccessRequest');

exports.requestAccess = async (req, res) => {
  const { patientId } = req.body;

  const patient = await User.findOne({ patientId, role: 'patient' });
  if (!patient) return res.status(404).json({ message: 'Patient not found' });

  const existing = await AccessRequest.findOne({ doctor: req.user._id, patient: patient._id });

  if (existing) {
    if (existing.status === 'pending' || existing.status === 'approved') {
      return res.status(400).json({ message: 'Already requested or approved' });
    }
    existing.status = 'pending';
    await existing.save();
    return res.json({ message: 'Request sent again' });
  }

  await AccessRequest.create({ doctor: req.user._id, patient: patient._id });
  res.status(201).json({ message: 'Request sent' });
};

exports.myPatients = async (req, res) => {
  const list = await AccessRequest.find({ doctor: req.user._id, status: 'approved' })
    .populate('patient', 'name patientId bloodGroup');
  res.json(list.map(a => a.patient));
};

exports.listRequests = async (req, res) => {
  const list = await AccessRequest.find({ patient: req.user._id })
    .populate('doctor', 'name licenseNumber')
    .sort({ createdAt: -1 });
  res.json(list);
};

exports.respond = async (req, res) => {
  const { action } = req.body;

  const request = await AccessRequest.findOne({ _id: req.params.id, patient: req.user._id });
  if (!request) return res.status(404).json({ message: 'Request not found' });

  if (action === 'approve' && request.status === 'pending') request.status = 'approved';
  else if (action === 'reject' && request.status === 'pending') request.status = 'rejected';
  else if (action === 'revoke' && request.status === 'approved') request.status = 'revoked';
  else return res.status(400).json({ message: 'Cannot do that action now' });

  await request.save();
  res.json({ message: 'Done', status: request.status });
};
