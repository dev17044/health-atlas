const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const report = require('../controllers/report.controller');

router.use(requireAuth);

router.get('/:id/url', report.getReportUrl);
router.post('/:id/remarks', requireRole('doctor'), report.addRemark);

module.exports = router;
