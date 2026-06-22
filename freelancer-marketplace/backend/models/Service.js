// backend/models/Service.js

const mongoose = require('mongoose');

const serviceSchema = mongoose.Schema(
    {
        title: { type: String, required: true },
        description: { type: String, required: true },
        price: { type: Number, required: true },
        category: { type: String, required: true },
        freelancerId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
    },
    { timestamps: true }
);

const Service = mongoose.model('Service', serviceSchema);
module.exports = Service;
