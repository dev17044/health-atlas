const mongoose = require('mongoose');

const familyLinkSchema = new mongoose.Schema({
  child: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  relation: { type: String, enum: ['father', 'mother'], required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('FamilyLink', familyLinkSchema);
