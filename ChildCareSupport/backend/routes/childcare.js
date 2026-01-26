const express = require('express');
const router = express.Router();
const childcareController = require('../controllers/childcareController');
const auth = require('../middleware/auth');

router.get('/providers', auth, childcareController.getAllProviders);
router.get('/providers/location', auth, childcareController.getProvidersByLocation);
router.get('/providers/:id', auth, childcareController.getProviderById);
router.post('/providers', auth, childcareController.createProvider);
router.put('/providers/:id', auth, childcareController.updateProvider);
router.post('/providers/:id/review', auth, childcareController.addReview);

module.exports = router;