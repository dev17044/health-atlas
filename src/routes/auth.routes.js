const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const auth = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth');

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });

router.post('/register', auth.register);
router.post('/login', loginLimiter, auth.login);
router.post('/logout', auth.logout);
router.get('/me', requireAuth, auth.me);

module.exports = router;
