const express = require('express');
const router = express.Router();
const matchingController = require('../controllers/matchingController');
const auth = require('../middleware/auth');

router.post('/requests', auth, matchingController.createRequest);
router.get('/requests', auth, matchingController.getUserRequests);
router.get('/requests/:requestId/matches', auth, matchingController.getMatches);
router.get('/matches', auth, matchingController.getUserMatches);
router.put('/matches/:matchId', auth, matchingController.updateMatchStatus);
router.get('/trust-insights/:providerId', auth, matchingController.getTrustScoreInsights);

module.exports = router;