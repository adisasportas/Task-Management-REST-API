const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const Category = require('../models/Category');

const JWT_SECRET = process.env.JWT_SECRET;


// Middleware to verify JWT
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).send('Authentication token is required');
    }

    if (!JWT_SECRET) {
        console.error('JWT_SECRET environment variable is not configured');
        return res.status(500).send('Server configuration error');
    }

    // Supports:
    // Authorization: Bearer <token>
    // Authorization: <token>
    const token = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : authHeader;

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).send('Invalid or expired token');
    }
};


// Get all categories
// GET /categories
router.get('/', verifyToken, async (req, res) => {
    try {
        const categories = await Category.find();
        res.json(categories);
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
});


// Get a category by ID
// GET /categories/:id
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).send('Category not found');
        }

        res.json(category);
    } catch (err) {
        console.error(err);
        res.status(400).send('Invalid category ID');
    }
});


// Create a new category
// POST /categories
router.post('/', verifyToken, async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).send('Name is required');
        }

        const newCategory = new Category({
            name,
            description
        });

        await newCategory.save();

        res.status(201).json(newCategory);
    } catch (err) {
        console.error(err);

        if (err.name === 'ValidationError') {
            return res.status(400).send(
                `Validation Error: ${err.message}`
            );
        }

        res.sendStatus(500);
    }
});


// Update a category
// PUT /categories/:id
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const { name, description } = req.body;

        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            {
                name,
                description
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedCategory) {
            return res.status(404).send('Category not found');
        }

        res.json(updatedCategory);
    } catch (err) {
        console.error(err);

        if (err.name === 'ValidationError') {
            return res.status(400).send(
                `Validation Error: ${err.message}`
            );
        }

        res.status(400).send('Unable to update category');
    }
});


// Update only the category name
// PATCH /categories/:id/name
router.patch('/:id/name', verifyToken, async (req, res) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(400).send('Name is required');
        }

        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            { name },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedCategory) {
            return res.status(404).send('Category not found');
        }

        res.json(updatedCategory);
    } catch (err) {
        console.error(err);
        res.status(400).send('Unable to update category name');
    }
});


// Delete a category
// DELETE /categories/:id
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const deletedCategory = await Category.findByIdAndDelete(
            req.params.id
        );

        if (!deletedCategory) {
            return res.status(404).send('Category not found');
        }

        res.json({
            message: 'Category deleted successfully',
            categoryId: req.params.id
        });
    } catch (err) {
        console.error(err);
        res.status(400).send('Invalid category ID');
    }
});


module.exports = router;
