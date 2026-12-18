const User = require('../modules/User');

exports.pending = async (req, res) => {
  const list = await User.find({ role: { $in: ['doctor', 'lab'] }, approved: false })
    .select('name email role licenseNumber createdAt');
  res.json(list);
};

exports.approve = async (req, res) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, role: { $in: ['doctor', 'lab'] } },
    { approved: true },
    { new: true }
  );
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: user.name + ' approved' });
};

exports.reject = async (req, res) => {
  await User.deleteOne({ _id: req.params.id, role: { $in: ['doctor', 'lab'] }, approved: false });
  res.json({ message: 'Rejected' });
};
