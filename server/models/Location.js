const mongoose = require('mongoose');

const locationSchema = mongoose.Schema({
    city_name: { type: String, required: true, unique: true },
    status: { type: String, enum: ['approved', 'pending'], default: 'pending' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const Location = mongoose.model('Location', locationSchema);
module.exports = Location;
