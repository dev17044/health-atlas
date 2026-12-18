const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth.routes'));
router.use('/patient', require('./patient.routes'));
router.use('/doctor', require('./doctor.routes'));
router.use('/lab', require('./lab.routes'));
router.use('/reports', require('./report.routes'));
router.use('/family', require('./family.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/emergency', require('./emergency.routes'));

module.exports = router;
