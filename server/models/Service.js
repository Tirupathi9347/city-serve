const mongoose = require('mongoose');

const serviceSchema = mongoose.Schema({
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    location: { type: String, required: true },
    covered_areas: [{ type: String }],
    landmark: { type: String },
    distance_from_landmark: { type: Number },
    estimated_time: { type: String },
    map_link: { type: String },
    image: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    averageRating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
}, { timestamps: true });

const Service = mongoose.model('Service', serviceSchema);
module.exports = Service;
