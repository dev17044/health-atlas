const Visit = require('../modules/Visit');

exports.addVisit = async (req, res) => {
  const { diagnosis, prescription, remarks } = req.body;
  if (!diagnosis) return res.status(400).json({ message: 'Diagnosis required' });

  const visit = await Visit.create({
    patient: req.patient._id,
    doctor: req.user._id,
    diagnosis,
    prescription,
    remarks,
  });
  res.status(201).json(visit);
};

exports.getPatientVisits = async (req, res) => {
  const visits = await Visit.find({ patient: req.patient._id })
    .populate('doctor', 'name')
    .sort({ createdAt: -1 });
  res.json(visits);
};
