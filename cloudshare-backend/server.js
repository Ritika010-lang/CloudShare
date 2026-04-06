require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const errorHandler = require('./middleware/errorHandler');
const { getAllFiles } = require('./services/dbService');

// Route imports
const uploadRoutes = require('./routes/upload');
const filesRoutes = require('./routes/files');
const shareRoutes = require('./routes/share');

const app = express();

// Security and utility middlewares
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL,
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// API Routes
app.use('/api/upload', uploadRoutes);
app.use('/api/files', filesRoutes);
app.use('/api/share', shareRoutes);

// Storage API Endpoint
app.get('/api/storage', async (req, res, next) => {
    try {
        console.log(`[Storage API] Calculating storage usage`);
        const files = await getAllFiles();
        
        const usedBytes = files.reduce((acc, file) => acc + (file.size || 0), 0);
        const limitBytes = 15 * 1024 * 1024 * 1024; // 15 GB
        
        const usedGB = (usedBytes / (1024 * 1024 * 1024)).toFixed(2);
        const percentage = Math.min((usedBytes / limitBytes) * 100, 100).toFixed(2);

        res.status(200).json({
            used: usedBytes,
            total: limitBytes,
            usedGB: parseFloat(usedGB),
            percentage: parseFloat(percentage)
        });
    } catch (error) {
        next(error);
    }
});

// 404 handler
app.use((req, res, next) => {
    res.status(404).json({ success: false, message: 'API route not found' });
});

// Global Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 CloudShare Backend running on http://localhost:${PORT}`);
});
