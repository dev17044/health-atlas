const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const admin = require('../controllers/admin.controller');

router.use(requireAuth, requireRole('admin'));

router.get('/pending', admin.pending);
router.patch('/approve/:id', admin.approve);
router.delete('/reject/:id', admin.reject);

module.exports = router;
