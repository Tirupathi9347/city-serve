const mongoose = require('mongoose');

const providerSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    location: { type: String },
    category: { type: String },
    status: { type: String, enum: ['approved', 'pending', 'rejected'], default: 'pending' },
    bio: { type: String },
    experience: { type: Number },
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    completedBookingsCount: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    identityStatus: { 
        type: String, 
        enum: ['unverified', 'pending', 'verified', 'rejected'], 
        default: 'unverified' 
    },
    verificationDocs: [{
        requirement: { type: mongoose.Schema.Types.ObjectId, ref: 'VerificationRequirement' },
        url: { type: String },
        status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
        submittedAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

const Provider = mongoose.model('Provider', providerSchema);
module.exports = Provider;
