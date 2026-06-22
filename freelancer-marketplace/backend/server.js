// backend/server.js

const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const cors = require('cors');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Register models
require('./models/User');
require('./models/Service');
require('./models/Request');

// Import routes
const userRoutes = require('./routes/userRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const requestRoutes = require('./routes/requestRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

const startServer = async () => {
    try {
        await connectDB();

        app.use('/api/users', userRoutes);
        app.use('/api/services', serviceRoutes);
        app.use('/api/requests', requestRoutes);

        app.get('/', (req, res) => {
            res.send('API is running...');
        });

        // Error handling middleware
        app.use(notFound);
        app.use(errorHandler);

        app.listen(PORT, () => {
            console.log(`🚀 Server running successfully on port ${PORT}`);
        });
    } catch (error) {
        console.error(`Error starting server: ${error.message}`);
        process.exit(1);
    }
};

startServer();
