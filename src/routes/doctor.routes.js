const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const checkAccess = require('../middleware/checkAccess');
const access = require('../controllers/access.controller');
const visit = require('../controllers/visit.controller');
const report = require('../controllers/report.controller');
const family = require('../controllers/family.controller');

router.use(requireAuth, requireRole('doctor'));

router.post('/access-request', access.requestAccess);
router.get('/patients', access.myPatients);

router.get('/patients/:patientId', checkAccess, (req, res) => {
  const p = req.patient;
  res.json({
    name: p.name,
    patientId: p.patientId,
    bloodGroup: p.bloodGroup,
    allergies: p.allergies,
    medications: p.medications,
    conditions: p.conditions,
  });
});
router.get('/patients/:patientId/visits', checkAccess, visit.getPatientVisits);
router.post('/patients/:patientId/visits', checkAccess, visit.addVisit);
router.get('/patients/:patientId/reports', checkAccess, report.getPatientReports);
router.get('/patients/:patientId/family', checkAccess, family.getPatientTree);

module.exports = router;
