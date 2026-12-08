const jwt = require('jsonwebtoken');

// Verifies the JWT sent in the Authorization header.
// Supports "Authorization: Bearer <token>" and "Authorization: <token>".
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).send('Authentication token is required');
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        console.error('JWT_SECRET environment variable is not configured');
        return res.status(500).send('Server configuration error');
    }

    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

    try {
        req.user = jwt.verify(token, secret);
        next();
    } catch (err) {
        return res.status(401).send('Invalid or expired token');
    }
}

// Allows the request only when the logged-in user is the user in :id.
function requireSelf(req, res, next) {
    if (!req.user || String(req.user.userId) !== String(req.params.id)) {
        return res.status(403).send('You can only modify your own account');
    }
    next();
}

module.exports = { verifyToken, requireSelf };
