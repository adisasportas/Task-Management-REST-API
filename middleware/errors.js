const mongoose = require('mongoose');

// Wraps an async route so rejected promises reach the error handler (no try/catch per route)
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Rejects malformed MongoDB ids before they reach the database
function validateId(req, res, next) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).send('Invalid ID');
    }
    next();
}

// Central error handler - maps common Mongoose errors to proper status codes
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    if (err.name === 'ValidationError') {
        return res.status(400).send(`Validation Error: ${err.message}`);
    }
    if (err.name === 'CastError') {
        return res.status(400).send('Invalid ID');
    }
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0] || 'value';
        return res.status(409).send(`${field} already in use`);
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).send('Invalid JSON body');
    }
    console.error(err);
    res.status(500).send('Server error');
}

module.exports = { asyncHandler, validateId, errorHandler };
