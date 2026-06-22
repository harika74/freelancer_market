// backend/middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

const protect = asyncHandler(async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                res.status(401);
                throw new Error('Not authorized, user not found');
            }

            next();
        } catch (error) {
            console.error(error);
            res.status(401);
            throw new Error('Not authorized, token failed');
        }
    }

    if (!token) {
        res.status(401);
        throw new Error('Not authorized, no token');
    }
});

const client = (req, res, next) => {
    if (req.user && req.user.role === 'Client') {
        next();
    } else {
        res.status(403);
        throw new Error('Not authorized as a Client');
    }
};

const freelancer = (req, res, next) => {
    if (req.user && req.user.role === 'Freelancer') {
        next();
    } else {
        res.status(403);
        throw new Error('Not authorized as a Freelancer');
    }
};

module.exports = { protect, client, freelancer };
