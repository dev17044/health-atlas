const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');
const report = require('../controllers/report.controller');

router.use(requireAuth, requireRole('lab'));

router.post('/reports', upload.single('file'), report.uploadReport);
router.get('/reports', report.labUploads);

module.exports = router;
