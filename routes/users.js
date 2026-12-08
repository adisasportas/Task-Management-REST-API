const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { verifyToken, requireSelf } = require('../middleware/auth');
const { asyncHandler, validateId } = require('../middleware/errors');

const router = express.Router();

const SALT_ROUNDS = 10;
const TOKEN_TTL = '1h';

function getSecret(res) {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        console.error('JWT_SECRET environment variable is not configured');
        res.status(500).send('Server configuration error');
    }
    return secret;
}

// GET /users
router.get(
    '/',
    verifyToken,
    asyncHandler(async (req, res) => {
        res.json(await User.find().select('-password'));
    })
);

// GET /users/:id
router.get(
    '/:id',
    verifyToken,
    validateId,
    asyncHandler(async (req, res) => {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).send('User not found');
        res.json(user);
    })
);

// POST /users - register
router.post(
    '/',
    asyncHandler(async (req, res) => {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).send('Username, email and password are required');
        }
        if (await User.exists({ email })) {
            return res.status(400).send('Email already in use');
        }
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        await User.create({ username, email, password: hashedPassword });
        res.status(201).send('User created');
    })
);

// POST /users/login
router.post(
    '/login',
    asyncHandler(async (req, res) => {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).send('Email and password are required');
        }

        const user = await User.findOne({ email });
        // Same message for unknown email and wrong password, so emails can't be probed
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).send('Invalid credentials');
        }

        const secret = getSecret(res);
        if (!secret) return;
        const token = jwt.sign({ userId: user._id, username: user.username }, secret, {
            expiresIn: TOKEN_TTL,
        });
        res.json({ token });
    })
);

// POST /users/whoami - decode a token
router.post('/whoami', (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(400).send('Token is required');

    const secret = getSecret(res);
    if (!secret) return;
    try {
        const { userId, username } = jwt.verify(token, secret);
        res.json({ userId, username });
    } catch {
        res.status(401).send('Invalid token');
    }
});

// PUT /users/:id - update own account
router.put(
    '/:id',
    verifyToken,
    requireSelf,
    validateId,
    asyncHandler(async (req, res) => {
        const { username, email, password } = req.body;
        const update = {};
        if (username) update.username = username;
        if (email) update.email = email;
        if (password) update.password = await bcrypt.hash(password, SALT_ROUNDS);

        const user = await User.findByIdAndUpdate(req.params.id, update, {
            new: true,
            runValidators: true,
        }).select('-password');
        if (!user) return res.status(404).send('User not found');
        res.json(user);
    })
);

// PATCH /users/:id/email - update own email
router.patch(
    '/:id/email',
    verifyToken,
    requireSelf,
    validateId,
    asyncHandler(async (req, res) => {
        const { id } = req.params;
        const { email } = req.body;
        if (!email) return res.status(400).send('Email is required');

        if (await User.exists({ email, _id: { $ne: id } })) {
            return res.status(400).send('Email already in use');
        }
        const user = await User.findByIdAndUpdate(
            id,
            { email },
            { new: true, runValidators: true }
        ).select('-password');
        if (!user) return res.status(404).send('User not found');
        res.json(user);
    })
);

// DELETE /users/:id - delete own account
router.delete(
    '/:id',
    verifyToken,
    requireSelf,
    validateId,
    asyncHandler(async (req, res) => {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).send('User not found');
        res.send(`User with ID ${req.params.id} was deleted`);
    })
);

module.exports = router;
