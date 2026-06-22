// backend/routes/requestRoutes.js

const express = require('express');
const { protect, freelancer, client } = require('../middleware/authMiddleware');
const Request = require('../models/Request');
const router = express.Router();

// POST: Client creates a new service request
router.post('/', protect, client, async (req, res) => {
    const { serviceId, freelancerId, price } = req.body;
    try {
        const request = await Request.create({
            serviceId,
            clientId: req.user._id,
            freelancerId,
            price,
            status: 'Pending',
        });
        res.status(201).json(request);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// GET: Single request by ID (for Payment page)
router.get('/:id', protect, async (req, res) => {
    try {
        const request = await Request.findById(req.params.id)
            .populate('serviceId', 'title description')
            .populate('freelancerId', 'name')
            .lean();

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        res.json({
            _id: request._id,
            service: request.serviceId,
            freelancerName: request.freelancerId ? request.freelancerId.name : 'Unknown',
            price: request.price,
            status: request.status,
            transactionId: request.transactionId,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching request details.' });
    }
});

// GET: Requests for a specific client
router.get('/client/:id', protect, client, async (req, res) => {
    try {
        const requests = await Request.find({ clientId: req.params.id })
            .populate('serviceId', 'title description')
            .populate('freelancerId', 'name')
            .lean();

        const formatted = requests.map((r) => ({
            _id: r._id,
            serviceTitle: r.serviceId ? r.serviceId.title : 'N/A',
            serviceDescription: r.serviceId ? r.serviceId.description : '',
            freelancerName: r.freelancerId ? r.freelancerId.name : 'Unknown',
            price: r.price,
            status: r.status,
            transactionId: r.transactionId,
            createdAt: r.createdAt,
        }));

        res.json(formatted);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching client requests.' });
    }
});

// GET: Requests for a specific freelancer
router.get('/freelancer/:id', protect, freelancer, async (req, res) => {
    try {
        const requests = await Request.find({ freelancerId: req.params.id })
            .populate('serviceId', 'title description')
            .populate('clientId', 'name')
            .lean();

        const formatted = requests.map((r) => ({
            _id: r._id,
            serviceTitle: r.serviceId ? r.serviceId.title : 'N/A',
            serviceDescription: r.serviceId ? r.serviceId.description : '',
            clientName: r.clientId ? r.clientId.name : 'Unknown',
            price: r.price,
            status: r.status,
            transactionId: r.transactionId,
            createdAt: r.createdAt,
        }));

        res.json(formatted);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching freelancer requests.' });
    }
});

// PUT: Freelancer updates status (Accept/Reject)
router.put('/:requestId/status', protect, freelancer, async (req, res) => {
    const { status } = req.body;
    try {
        const request = await Request.findOneAndUpdate(
            { _id: req.params.requestId, freelancerId: req.user._id },
            { status },
            { new: true }
        );
        if (!request) {
            return res.status(404).json({ message: 'Request not found or not authorized.' });
        }
        res.json(request);
    } catch (error) {
        res.status(500).json({ message: 'Error updating request status.' });
    }
});

// PUT: Client completes payment
router.put('/:requestId/payment', protect, client, async (req, res) => {
    const { transactionId } = req.body;
    try {
        const request = await Request.findOneAndUpdate(
            { _id: req.params.requestId, clientId: req.user._id, status: 'Accepted' },
            { status: 'Paid', transactionId },
            { new: true }
        );
        if (!request) {
            return res.status(404).json({ message: 'Request not found or not in Accepted state.' });
        }
        res.json(request);
    } catch (error) {
        res.status(500).json({ message: 'Error processing payment.' });
    }
});

module.exports = router;
