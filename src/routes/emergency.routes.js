const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const emergency = require('../controllers/emergency.controller');

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 });

router.get('/:token', limiter, emergency.getEmergencyInfo);

module.exports = router;
