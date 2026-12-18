const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const patient = require('../controllers/patient.controller');
const access = require('../controllers/access.controller');

router.use(requireAuth, requireRole('patient'));

router.get('/profile', patient.getProfile);
router.put('/profile', patient.updateProfile);
router.get('/visits', patient.getVisits);
router.get('/reports', patient.getReports);

router.get('/qrcodes', patient.getQRCodes);
router.post('/emergency/regenerate', patient.regenerateEmergency);
router.patch('/emergency/toggle', patient.toggleEmergency);

router.get('/access', access.listRequests);
router.patch('/access/:id', access.respond);

module.exports = router;
