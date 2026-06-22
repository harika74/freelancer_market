// backend/routes/serviceRoutes.js

const express = require('express');
const { protect, freelancer } = require('../middleware/authMiddleware');
const Service = require('../models/Service');
const router = express.Router();

// POST: Create a new service (Freelancer only)
router.post('/', protect, freelancer, async (req, res) => {
    const { title, description, price, category } = req.body;
    try {
        const service = new Service({
            title,
            description,
            price,
            category,
            freelancerId: req.user._id,
        });
        const createdService = await service.save();
        res.status(201).json(createdService);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// GET: All services (for Client Dashboard)
router.get('/', protect, async (req, res) => {
    try {
        const services = await Service.find({})
            .lean()
            .populate('freelancerId', 'name');

        const formattedServices = services.map((service) => ({
            _id: service._id,
            title: service.title,
            description: service.description,
            price: service.price,
            category: service.category,
            freelancerId: service.freelancerId ? service.freelancerId._id : null,
            freelancerName: service.freelancerId
                ? service.freelancerId.name
                : 'Unknown Freelancer',
        }));

        res.json(formattedServices);
    } catch (error) {
        console.error('Error fetching all services:', error);
        res.status(500).json({ message: 'Server error fetching all services.' });
    }
});

// GET: Freelancer's own services
router.get('/me', protect, freelancer, async (req, res) => {
    try {
        const services = await Service.find({ freelancerId: req.user._id });
        res.json(services);
    } catch (error) {
        console.error("Error fetching freelancer's own services:", error);
        res.status(500).json({ message: 'Server error fetching services.' });
    }
});

// DELETE: Remove a service (Freelancer only)
router.delete('/:id', protect, freelancer, async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);

        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        if (service.freelancerId.toString() !== req.user._id.toString()) {
            return res
                .status(403)
                .json({ message: 'Not authorized to delete this service' });
        }

        await Service.deleteOne({ _id: req.params.id });
        res.json({ message: 'Service successfully deleted' });
    } catch (error) {
        console.error('Error deleting service:', error);
        res.status(500).json({ message: 'Server error during deletion.' });
    }
});

module.exports = router;
