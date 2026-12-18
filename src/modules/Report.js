const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lab: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileName: String,
  fileKey: { type: String, required: true },
  remark: String,
  doctorRemarks: [{
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    doctorName: String,
    text: String,
    date: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
