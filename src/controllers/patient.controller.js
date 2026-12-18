const crypto = require('crypto');
const QRCode = require('qrcode');
const Visit = require('../modules/Visit');
const Report = require('../modules/Report');

exports.getProfile = (req, res) => {
  const u = req.user;
  res.json({
    name: u.name,
    email: u.email,
    patientId: u.patientId,
    bloodGroup: u.bloodGroup,
    allergies: u.allergies,
    medications: u.medications,
    conditions: u.conditions,
    emergencyContact: u.emergencyContact,
    emergencyEnabled: u.emergencyEnabled,
  });
};

exports.updateProfile = async (req, res) => {
  const fields = ['name', 'bloodGroup', 'allergies', 'medications', 'conditions', 'emergencyContact'];
  for (const f of fields) {
    if (req.body[f] !== undefined) req.user[f] = req.body[f];
  }
  await req.user.save();
  res.json({ message: 'Profile updated' });
};

exports.getVisits = async (req, res) => {
  const visits = await Visit.find({ patient: req.user._id })
    .populate('doctor', 'name')
    .sort({ createdAt: -1 });
  res.json(visits);
};

exports.getReports = async (req, res) => {
  const reports = await Report.find({ patient: req.user._id })
    .populate('lab', 'name')
    .sort({ createdAt: -1 });
  res.json(reports);
};

exports.getQRCodes = async (req, res) => {
  const base = process.env.CLIENT_URL;
  const accessUrl = `${base}/doctor/request/${req.user.patientId}`;
  const emergencyUrl = `${base}/emergency/${req.user.emergencyToken}`;

  res.json({
    accessQR: await QRCode.toDataURL(accessUrl),
    emergencyQR: await QRCode.toDataURL(emergencyUrl),
    emergencyEnabled: req.user.emergencyEnabled,
  });
};

exports.regenerateEmergency = async (req, res) => {
  req.user.emergencyToken = crypto.randomUUID();
  await req.user.save();
  res.json({ message: 'New emergency QR created' });
};

exports.toggleEmergency = async (req, res) => {
  req.user.emergencyEnabled = !req.user.emergencyEnabled;
  await req.user.save();
  res.json({ emergencyEnabled: req.user.emergencyEnabled });
};
