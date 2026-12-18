const mongoose = require('mongoose');

const accessRequestSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'revoked'],
    default: 'pending',
  },
}, { timestamps: true });

accessRequestSchema.index({ doctor: 1, patient: 1 }, { unique: true });

module.exports = mongoose.model('AccessRequest', accessRequestSchema);
