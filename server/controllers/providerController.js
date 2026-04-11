const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Provider = require('../models/Provider');
const VerificationRequirement = require('../models/VerificationRequirement');
const mongoose = require('mongoose');

// @desc    Get provider analytics
// @route   GET /api/provider/analytics
// @access  Private/Provider
const getAnalytics = async (req, res) => {
    try {
        const providerId = new mongoose.Types.ObjectId(req.user._id);

        // 1. Basic Stats & Total Earnings
        const statsPipeline = [
            { $match: { provider: providerId } },
            {
                $lookup: {
                    from: 'services',
                    localField: 'service',
                    foreignField: '_id',
                    as: 'serviceData'
                }
            },
            { $unwind: '$serviceData' },
            {
                $group: {
                    _id: null,
                    totalBookings: { $sum: 1 },
                    completedBookings: {
                        $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] }
                    },
                    totalEarnings: {
                        $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, '$serviceData.price', 0] }
                    },
                    averageRating: { $avg: '$rating' }
                }
            }
        ];

        const statsResult = await Booking.aggregate(statsPipeline);
        const stats = statsResult[0] || {
            totalBookings: 0,
            completedBookings: 0,
            totalEarnings: 0,
            averageRating: 0
        };

        // 2. Monthly Earnings (Last 6 Months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyPipeline = [
            { 
                $match: { 
                    provider: providerId, 
                    status: 'Completed',
                    createdAt: { $gte: sixMonthsAgo }
                } 
            },
            {
                $lookup: {
                    from: 'services',
                    localField: 'service',
                    foreignField: '_id',
                    as: 'serviceData'
                }
            },
            { $unwind: '$serviceData' },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
                    earnings: { $sum: '$serviceData.price' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ];

        const monthlyEarnings = await Booking.aggregate(monthlyPipeline);

        // 3. Status Distribution (for Pie Chart)
        const statusPipeline = [
            { $match: { provider: providerId } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ];

        const statusDist = await Booking.aggregate(statusPipeline);

        // 4. Activity Insights (Simple Logic)
        const completionRate = stats.totalBookings > 0 
            ? (stats.completedBookings / stats.totalBookings) * 100 
            : 0;

        res.json({
            totalEarnings: stats.totalEarnings,
            totalBookings: stats.totalBookings,
            completedBookings: stats.completedBookings,
            completionRate: completionRate.toFixed(1),
            averageRating: (stats.averageRating || 0).toFixed(1),
            monthlyEarnings,
            statusDist
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getVerificationStatus = async (req, res) => {
    try {
        let provider = await Provider.findOne({ user: req.user._id }).populate('verificationDocs.requirement');
        
        if (!provider) {
             // Create provider profile if missing (auto-sync)
             provider = await Provider.create({
                 user: req.user._id,
                 identityStatus: 'unverified'
             });
        }

        const requirements = await VerificationRequirement.find({ isActive: true });
        
        res.json({
            identityStatus: provider.identityStatus,
            isVerified: provider.isVerified,
            submissions: provider.verificationDocs || [],
            requirements: requirements
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const submitVerificationDocs = async (req, res) => {
    try {
        const { documents } = req.body;
        const provider = await Provider.findOne({ user: req.user._id });

        if (!provider) return res.status(404).json({ message: 'Provider profile not found' });

        documents.forEach(doc => {
            const index = provider.verificationDocs.findIndex(d => d.requirement && d.requirement.toString() === doc.requirementId);
            if (index > -1) {
                provider.verificationDocs[index].url = doc.url;
                provider.verificationDocs[index].status = 'pending';
                provider.verificationDocs[index].submittedAt = Date.now();
            } else {
                provider.verificationDocs.push({
                    requirement: doc.requirementId,
                    url: doc.url,
                    status: 'pending'
                });
            }
        });

        provider.identityStatus = 'pending';
        await provider.save();

        res.json({ message: 'Documents submitted successfully for review', provider });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAnalytics,
    getVerificationStatus,
    submitVerificationDocs
};
