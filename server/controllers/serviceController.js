const Service = require('../models/Service');
const Category = require('../models/Category');

const createService = async (req, res) => {
    const { 
        title, description, price, category, location, image,
        covered_areas, landmark, distance_from_landmark, estimated_time, map_link 
    } = req.body;

    // Validation for new required fields
    if (!landmark || distance_from_landmark === undefined || !estimated_time) {
        return res.status(400).json({ message: 'Landmark, distance, and estimated time are required' });
    }

    try {
        // Resolve category: could be an ID or a name string
        let categoryName = category;
        if (category && category.match(/^[0-9a-fA-F]{24}$/)) {
            const cat = await Category.findById(category);
            categoryName = cat ? cat.name : category;
        }

        const service = await Service.create({
            provider: req.user._id,
            title,
            description,
            price,
            category: categoryName,
            location,
            image,
            covered_areas,
            landmark,
            distance_from_landmark,
            estimated_time,
            map_link,
            status: 'pending', // Always starts pending for approval
        });

        if (service) {
            res.status(201).json(service);
        } else {
            res.status(400).json({ message: 'Invalid service data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getServices = async (req, res) => {
    const { category, location } = req.query;

    // Include approved services AND legacy services that have no status field
    const queryObject = {
        $or: [{ status: 'approved' }, { status: { $exists: false } }, { status: null }]
    };

    if (category) queryObject.category = { $regex: category, $options: 'i' };
    if (location) queryObject.location = { $regex: location, $options: 'i' };

    try {
        const services = await Service.find(queryObject).populate({
            path: 'provider',
            select: 'name email avatar',
            populate: { path: 'providerDetails' }
        });
        res.json(services);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getServiceById = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id).populate({
            path: 'provider',
            select: 'name email avatar',
            populate: { path: 'providerDetails' }
        });
        if (service) {
            res.json(service);
        } else {
            res.status(404).json({ message: 'Service not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateService = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);

        if (service) {
            if (service.provider.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            let categoryName = req.body.category || service.category;
            if (req.body.category && req.body.category.match(/^[0-9a-fA-F]{24}$/)) {
                const cat = await Category.findById(req.body.category);
                categoryName = cat ? cat.name : req.body.category;
            }

            service.title = req.body.title || service.title;
            service.description = req.body.description || service.description;
            service.price = req.body.price || service.price;
            service.category = categoryName;
            service.location = req.body.location || service.location;
            service.image = req.body.image || service.image;
            
            // Update new fields
            service.covered_areas = req.body.covered_areas !== undefined ? req.body.covered_areas : service.covered_areas;
            service.landmark = req.body.landmark !== undefined ? req.body.landmark : service.landmark;
            service.distance_from_landmark = req.body.distance_from_landmark !== undefined ? req.body.distance_from_landmark : service.distance_from_landmark;
            service.estimated_time = req.body.estimated_time !== undefined ? req.body.estimated_time : service.estimated_time;
            service.map_link = req.body.map_link !== undefined ? req.body.map_link : service.map_link;

            service.status = 'pending'; // Re-submit for approval on edit

            const updatedService = await service.save();
            res.json(updatedService);
        } else {
            res.status(404).json({ message: 'Service not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteService = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);

        if (service) {
            if (service.provider.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }
            await service.deleteOne();
            res.json({ message: 'Service removed' });
        } else {
            res.status(404).json({ message: 'Service not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getProviderServices = async (req, res) => {
    try {
        // Fetch ALL services for this provider regardless of status
        const services = await Service.find({ provider: req.user._id }).sort({ createdAt: -1 });
        
        // Normalize: services that existed before the status field was added
        // should be treated as 'approved' since they were already live
        const normalized = services.map(s => {
            const obj = s.toObject();
            if (!obj.status) obj.status = 'approved';
            return obj;
        });

        res.json(normalized);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getRecommendedServices = async (req, res) => {
    const { location } = req.query;

    try {
        let recommended = [];

        // 1. Try to get highly rated services in the user's location
        if (location) {
            recommended = await Service.find({
                location: { $regex: location, $options: 'i' },
                status: 'approved',
                averageRating: { $gte: 4 }
            })
            .sort({ averageRating: -1, numReviews: -1 })
            .limit(6)
            .populate('provider', 'name');
        }

        // 2. If we don't have enough local high-rated services, get generally popular ones in location
        if (recommended.length < 3 && location) {
            const extraLocal = await Service.find({
                location: { $regex: location, $options: 'i' },
                status: 'approved',
                _id: { $nin: recommended.map(r => r._id) }
            })
            .sort({ numReviews: -1, createdAt: -1 })
            .limit(6 - recommended.length)
            .populate('provider', 'name');
            
            recommended = [...recommended, ...extraLocal];
        }

        // 3. Absolute fallback: Most popular services globally
        if (recommended.length < 6) {
            const popular = await Service.find({
                status: 'approved',
                _id: { $nin: recommended.map(r => r._id) }
            })
            .sort({ numReviews: -1, averageRating: -1 })
            .limit(6 - recommended.length)
            .populate('provider', 'name');

            recommended = [...recommended, ...popular];
        }

        // Deep populate providerDetails for recommendations too
        const populatedRecommended = await Service.populate(recommended, {
            path: 'provider',
            select: 'name email avatar',
            populate: { path: 'providerDetails' }
        });

        res.json(populatedRecommended);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createService,
    getServices,
    getServiceById,
    updateService,
    deleteService,
    getProviderServices,
    getRecommendedServices,
};
