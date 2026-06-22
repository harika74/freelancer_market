// backend/routes/userRoutes.js

const express = require('express');
const router = express.Router();
const { registerUser, authUser } = require('../controllers/userController');

// Routes for Registration and Login
router.post('/register', registerUser);
router.post('/login', authUser);

module.exports = router;
