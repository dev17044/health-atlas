const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../modules/User');
const makePatientId = require('../utils/makePatientId');

function sendToken(res, user) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

exports.register = async (req, res) => {
  const { name, email, password, role, licenseNumber } = req.body;

  if (!['patient', 'doctor', 'lab'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ message: 'Name, email and a 6+ char password required' });
  }
  if (role !== 'patient' && !licenseNumber) {
    return res.status(400).json({ message: 'License number required' });
  }

  const cleanEmail = email.toLowerCase().trim();
  const exists = await User.findOne({ email: cleanEmail });
  if (exists) return res.status(400).json({ message: 'Email already used' });

  const hashed = await bcrypt.hash(password, 10);

  const data = { name, email: cleanEmail, password: hashed, role, approved: role === 'patient' };
  if (role === 'patient') {
    data.patientId = await makePatientId();
    data.emergencyToken = crypto.randomUUID();
  } else {
    data.licenseNumber = licenseNumber;
  }

  await User.create(data);

  if (role === 'patient') {
    return res.status(201).json({ message: 'Registered, you can login now' });
  }
  res.status(201).json({ message: 'Registered, wait for admin approval' });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Wrong email or password' });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user) return res.status(400).json({ message: 'Wrong email or password' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ message: 'Wrong email or password' });

  if (!user.approved) return res.status(403).json({ message: 'Account not approved yet' });

  sendToken(res, user);
  res.json({ id: user._id, name: user.name, role: user.role, patientId: user.patientId });
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
};

exports.me = (req, res) => {
  const u = req.user;
  res.json({ id: u._id, name: u.name, role: u.role, patientId: u.patientId });
};
