const Location = require('../models/Location');

// @desc Get all approved locations (public)
const getLocations = async (req, res) => {
    try {
        const locations = await Location.find({ status: 'approved' });
        res.json(locations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc Request a new location (authenticated user)
const requestLocation = async (req, res) => {
    const { city_name } = req.body;
    if (!city_name) return res.status(400).json({ message: 'city_name is required' });
    try {
        const location = await Location.create({
            city_name,
            status: 'pending',
            createdBy: req.user._id,
        });
        res.status(201).json(location);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc Add a location directly (admin)
const addLocation = async (req, res) => {
    const { city_name, status } = req.body;
    if (!city_name) return res.status(400).json({ message: 'city_name is required' });
    try {
        const location = await Location.create({
            city_name,
            status: status || 'approved',
            createdBy: req.user._id,
        });
        res.status(201).json(location);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc Update a location (admin)
const updateLocation = async (req, res) => {
    try {
        const location = await Location.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        if (!location) return res.status(404).json({ message: 'Location not found' });
        res.json(location);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc Delete a location (admin)
const deleteLocation = async (req, res) => {
    try {
        const location = await Location.findByIdAndDelete(req.params.id);
        if (!location) return res.status(404).json({ message: 'Location not found' });
        res.json({ message: 'Location removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getLocations, requestLocation, addLocation, updateLocation, deleteLocation };
