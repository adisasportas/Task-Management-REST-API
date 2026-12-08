const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const router = express.Router();
const User = require('../models/User');
const { verifyToken, requireSelf } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET;


// Get all users
// GET http://localhost:5001/users/
router.get('/', verifyToken, async (req, res) => {
    try {
        const allUsers = await User.find().select('-password');
        res.json(allUsers);
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
});


// Get a single user by ID
// GET http://localhost:5001/users/:id
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).send('User not found');
        }

        res.json(user);
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
});


// Create a new user
// POST http://localhost:5001/users/
router.post('/', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res
                .status(400)
                .send('Username, email and password are required');
        }

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).send('Email already in use');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username,
            email,
            password: hashedPassword,
        });

        await newUser.save();

        res.status(201).send('User created');
    } catch (err) {
        console.error('Error creating user:', err);

        if (err.code === 11000) {
            return res.status(409).send('Username or email already in use');
        }

        if (err.name === 'ValidationError') {
            return res.status(400).send(`Validation Error: ${err.message}`);
        }

        res.status(500).send('Server error');
    }
});


// User login
// POST http://localhost:5001/users/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).send('Email and password are required');
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).send('Unknown email');
        }

        const isValidPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!isValidPassword) {
            return res.status(401).send('Invalid credentials');
        }

        if (!JWT_SECRET) {
            console.error('JWT_SECRET environment variable is not configured');
            return res.status(500).send('Server configuration error');
        }

        const token = jwt.sign(
            {
                userId: user._id,
                username: user.username,
            },
            JWT_SECRET,
            {
                expiresIn: '1h',
            }
        );

        res.json({ token });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});


// Decode token and return current user ID
// POST http://localhost:5001/users/whoami
router.post('/whoami', (req, res) => {
    const { token } = req.body;

    if (!token) {
        return res.status(400).send('Token is required');
    }

    if (!JWT_SECRET) {
        console.error('JWT_SECRET environment variable is not configured');
        return res.status(500).send('Server configuration error');
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        res.json({
            userId: decoded.userId,
            username: decoded.username,
        });
    } catch (err) {
        res.status(401).send('Invalid token');
    }
});


// Update user
// PUT http://localhost:5001/users/:id
router.put('/:id', verifyToken, requireSelf, async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const updateData = {};

        if (username) {
            updateData.username = username;
        }

        if (email) {
            updateData.email = email;
        }

        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true,
            }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).send('User not found');
        }

        res.json(updatedUser);
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
});


// Update user email
// PATCH http://localhost:5001/users/:id/email
router.patch('/:id/email', verifyToken, requireSelf, async (req, res) => {
    try {
        const { id } = req.params;
        const { email } = req.body;

        if (!email) {
            return res.status(400).send('Email is required');
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).send('User not found');
        }

        const emailExists = await User.findOne({
            email,
            _id: { $ne: id },
        });

        if (emailExists) {
            return res.status(400).send('Email already in use');
        }

        user.email = email;

        await user.save();

        const updatedUser = await User.findById(id).select('-password');

        res.json(updatedUser);
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
});


// Delete user
// DELETE http://localhost:5001/users/:id
router.delete('/:id', verifyToken, requireSelf, async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.params.id);

        if (!deletedUser) {
            return res.status(404).send('User not found');
        }

        res.send(`User with ID ${req.params.id} was deleted`);
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
});


module.exports = router;
