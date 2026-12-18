const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const family = require('../controllers/family.controller');

router.use(requireAuth, requireRole('patient'));

router.get('/', family.getMyTree);

router.post('/link', family.requestLink);
router.get('/requests', family.incomingRequests);
router.patch('/requests/:id', family.respondLink);
router.delete('/link/:relation', family.unlink);

router.post('/manual', family.addManual);
router.delete('/manual/:id', family.removeManual);

module.exports = router;
