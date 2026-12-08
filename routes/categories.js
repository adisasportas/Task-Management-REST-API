const express = require('express');
const Category = require('../models/Category');
const { verifyToken } = require('../middleware/auth');
const { asyncHandler, validateId } = require('../middleware/errors');

const router = express.Router();
router.use(verifyToken);
router.param('id', (req, res, next) => validateId(req, res, next));

// GET /categories
router.get(
    '/',
    asyncHandler(async (req, res) => {
        res.json(await Category.find());
    })
);

// GET /categories/:id
router.get(
    '/:id',
    asyncHandler(async (req, res) => {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).send('Category not found');
        res.json(category);
    })
);

// POST /categories
router.post(
    '/',
    asyncHandler(async (req, res) => {
        const { name, description } = req.body;
        if (!name) return res.status(400).send('Name is required');
        const category = await Category.create({ name, description });
        res.status(201).json(category);
    })
);

// PUT /categories/:id
router.put(
    '/:id',
    asyncHandler(async (req, res) => {
        const { name, description } = req.body;
        const category = await Category.findByIdAndUpdate(
            req.params.id,
            { name, description },
            { new: true, runValidators: true }
        );
        if (!category) return res.status(404).send('Category not found');
        res.json(category);
    })
);

// PATCH /categories/:id/name
router.patch(
    '/:id/name',
    asyncHandler(async (req, res) => {
        const { name } = req.body;
        if (!name) return res.status(400).send('Name is required');
        const category = await Category.findByIdAndUpdate(
            req.params.id,
            { name },
            { new: true, runValidators: true }
        );
        if (!category) return res.status(404).send('Category not found');
        res.json(category);
    })
);

// DELETE /categories/:id
router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) return res.status(404).send('Category not found');
        res.json({ message: 'Category deleted successfully', categoryId: req.params.id });
    })
);

module.exports = router;
