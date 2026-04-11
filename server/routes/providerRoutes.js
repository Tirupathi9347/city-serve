const express = require('express');
const router = express.Router();
const { getAnalytics, getVerificationStatus, submitVerificationDocs } = require('../controllers/providerController');
const { protect, provider } = require('../middleware/authMiddleware');

router.get('/analytics', protect, provider, getAnalytics);
router.get('/verification-status', protect, provider, getVerificationStatus);
router.post('/submit-verification', protect, provider, submitVerificationDocs);

module.exports = router;
