const express = require('express');
const router = express.Router();
const { getLocations, requestLocation, addLocation, updateLocation, deleteLocation } = require('../controllers/locationController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', getLocations);
router.post('/request', protect, requestLocation);
router.post('/', protect, admin, addLocation);
router.route('/:id')
    .put(protect, admin, updateLocation)
    .delete(protect, admin, deleteLocation);

module.exports = router;
