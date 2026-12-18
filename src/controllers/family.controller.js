const User = require('../modules/User');
const FamilyLink = require('../modules/FamilyLink');
const calcRisk = require('../utils/familyRisk');

function shape(user, relation) {
  if (!user) return null;
  return { relation, name: user.name, patientId: user.patientId, conditions: user.conditions || [] };
}

async function buildFamily(patient) {
  const father = patient.fatherId ? await User.findById(patient.fatherId) : null;
  const mother = patient.motherId ? await User.findById(patient.motherId) : null;

  const pGrandFather = father?.fatherId ? await User.findById(father.fatherId) : null;
  const pGrandMother = father?.motherId ? await User.findById(father.motherId) : null;
  const mGrandFather = mother?.fatherId ? await User.findById(mother.fatherId) : null;
  const mGrandMother = mother?.motherId ? await User.findById(mother.motherId) : null;

  const linked = [
    shape(father, 'father'),
    shape(mother, 'mother'),
    shape(pGrandFather, 'paternal grandfather'),
    shape(pGrandMother, 'paternal grandmother'),
    shape(mGrandFather, 'maternal grandfather'),
    shape(mGrandMother, 'maternal grandmother'),
  ].filter(Boolean);

  const manual = patient.manualRelatives.map(r => ({
    _id: r._id,
    relation: r.relation,
    name: r.name,
    conditions: r.conditions,
  }));

  const risks = calcRisk([...linked, ...manual]);

  return { linked, manual, risks };
}

exports.getMyTree = async (req, res) => {
  res.json(await buildFamily(req.user));
};

exports.getPatientTree = async (req, res) => {
  res.json(await buildFamily(req.patient));
};

exports.requestLink = async (req, res) => {
  const { parentPatientId, relation } = req.body;
  if (!['father', 'mother'].includes(relation)) {
    return res.status(400).json({ message: 'Relation must be father or mother' });
  }

  const parent = await User.findOne({ patientId: parentPatientId, role: 'patient' });
  if (!parent) return res.status(404).json({ message: 'Patient not found' });
  if (parent._id.equals(req.user._id)) {
    return res.status(400).json({ message: "You can't link yourself" });
  }

  await FamilyLink.deleteMany({ child: req.user._id, relation });
  await FamilyLink.create({ child: req.user._id, parent: parent._id, relation });
  res.status(201).json({ message: 'Request sent to ' + parent.name });
};

exports.incomingRequests = async (req, res) => {
  const list = await FamilyLink.find({ parent: req.user._id, status: 'pending' })
    .populate('child', 'name patientId');
  res.json(list);
};

exports.respondLink = async (req, res) => {
  const { action } = req.body;

  const link = await FamilyLink.findOne({ _id: req.params.id, parent: req.user._id, status: 'pending' });
  if (!link) return res.status(404).json({ message: 'Request not found' });

  if (action === 'approve') {
    link.status = 'approved';
    const field = link.relation === 'father' ? 'fatherId' : 'motherId';
    await User.findByIdAndUpdate(link.child, { [field]: link.parent });
  } else if (action === 'reject') {
    link.status = 'rejected';
  } else {
    return res.status(400).json({ message: 'Invalid action' });
  }

  await link.save();
  res.json({ message: 'Done' });
};

exports.unlink = async (req, res) => {
  const { relation } = req.params;
  if (!['father', 'mother'].includes(relation)) {
    return res.status(400).json({ message: 'Invalid relation' });
  }
  const field = relation === 'father' ? 'fatherId' : 'motherId';
  req.user[field] = undefined;
  await req.user.save();
  await FamilyLink.deleteMany({ child: req.user._id, relation });
  res.json({ message: 'Unlinked' });
};

exports.addManual = async (req, res) => {
  const { relation, name, conditions } = req.body;
  if (!relation || !name) return res.status(400).json({ message: 'Relation and name required' });

  req.user.manualRelatives.push({ relation, name, conditions: conditions || [] });
  await req.user.save();
  res.status(201).json({ message: 'Added' });
};

exports.removeManual = async (req, res) => {
  req.user.manualRelatives.pull(req.params.id);
  await req.user.save();
  res.json({ message: 'Removed' });
};
