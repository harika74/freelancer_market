// backend/models/Request.js

const mongoose = require('mongoose');

const requestSchema = mongoose.Schema(
    {
        serviceId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Service' },
        clientId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
        freelancerId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
        price: { type: Number, required: true },
        status: {
            type: String,
            required: true,
            default: 'Pending',
            enum: ['Pending', 'Accepted', 'Rejected', 'Paid'],
        },
        transactionId: { type: String, required: false },
    },
    { timestamps: true }
);

const Request = mongoose.model('Request', requestSchema);
module.exports = Request;
