const Report = require('../modules/Report');
const User = require('../modules/User');
const AccessRequest = require('../modules/AccessRequest');
const { uploadFile, getSignedUrl } = require('../utils/storage');

exports.uploadReport = async (req, res) => {
  const { patientId, remark } = req.body;
  if (!req.file) return res.status(400).json({ message: 'PDF file required' });

  const patient = await User.findOne({ patientId, role: 'patient' });
  if (!patient) return res.status(404).json({ message: 'Patient not found' });

  const safeName = req.file.originalname.replace(/[^a-zA-Z0-9.]/g, '_');
  const key = `${patient.patientId}/${Date.now()}-${safeName}`;

  await uploadFile(key, req.file.buffer, req.file.mimetype);

  const report = await Report.create({
    patient: patient._id,
    lab: req.user._id,
    fileName: req.file.originalname,
    fileKey: key,
    remark,
  });
  res.status(201).json(report);
};

exports.labUploads = async (req, res) => {
  const list = await Report.find({ lab: req.user._id })
    .populate('patient', 'name patientId')
    .sort({ createdAt: -1 });
  res.json(list);
};

exports.getPatientReports = async (req, res) => {
  const list = await Report.find({ patient: req.patient._id })
    .populate('lab', 'name')
    .sort({ createdAt: -1 });
  res.json(list);
};

async function canView(user, report) {
  if (user.role === 'patient') return report.patient.equals(user._id);
  if (user.role === 'lab') return report.lab.equals(user._id);
  if (user.role === 'doctor') {
    const access = await AccessRequest.findOne({
      doctor: user._id,
      patient: report.patient,
      status: 'approved',
    });
    return !!access;
  }
  return false;
}

exports.getReportUrl = async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) return res.status(404).json({ message: 'Report not found' });

  if (!(await canView(req.user, report))) {
    return res.status(403).json({ message: 'Not allowed' });
  }

  const url = await getSignedUrl(report.fileKey);
  res.json({ url });
};

exports.addRemark = async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ message: 'Remark text required' });

  const report = await Report.findById(req.params.id);
  if (!report) return res.status(404).json({ message: 'Report not found' });

  if (!(await canView(req.user, report))) {
    return res.status(403).json({ message: 'Not allowed' });
  }

  report.doctorRemarks.push({ doctor: req.user._id, doctorName: req.user.name, text });
  await report.save();
  res.json(report);
};
