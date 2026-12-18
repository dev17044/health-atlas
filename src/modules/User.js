const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['patient', 'doctor', 'lab', 'admin'], required: true },

  approved: { type: Boolean, default: false },
  licenseNumber: String,

  patientId: { type: String, unique: true, sparse: true },
  bloodGroup: String,
  allergies: [String],
  medications: [String],
  conditions: [String],
  emergencyContact: { name: String, phone: String },

  emergencyToken: { type: String, unique: true, sparse: true },
  emergencyEnabled: { type: Boolean, default: true },

  fatherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  motherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  manualRelatives: [{
    relation: String,
    name: String,
    conditions: [String],
  }],
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
