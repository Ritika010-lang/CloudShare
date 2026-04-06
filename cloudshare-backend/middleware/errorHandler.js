const errorHandler = (err, req, res, next) => {
    console.error('🔥 Error Caught:', err.message, err.stack);
    
    // Default to 500 server error safely
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        error: message
    });
};

module.exports = errorHandler;
