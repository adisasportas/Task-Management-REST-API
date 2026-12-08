const express = require('express');
const Task = require('../models/Task');
const { verifyToken } = require('../middleware/auth');
const { asyncHandler, validateId } = require('../middleware/errors');

const router = express.Router();
router.use(verifyToken);
router.param('id', (req, res, next) => validateId(req, res, next));

const ALLOWED_STATUSES = Task.schema.path('status').enumValues;

// Builds a MongoDB filter from ?status= and ?dueDate= (returns { error } when invalid)
function buildFilter({ status, dueDate }) {
    const filter = {};

    if (status) {
        const normalized = ALLOWED_STATUSES.find((s) => s.toLowerCase() === status.toLowerCase());
        if (!normalized)
            return { error: { message: 'Invalid status', allowedStatuses: ALLOWED_STATUSES } };
        filter.status = normalized;
    }

    if (dueDate) {
        const day = new Date(dueDate);
        if (Number.isNaN(day.getTime())) return { error: { message: 'Invalid dueDate' } };
        day.setHours(0, 0, 0, 0);
        const nextDay = new Date(day);
        nextDay.setDate(nextDay.getDate() + 1);
        filter.dueDate = { $gte: day, $lt: nextDay };
    }

    return { filter };
}

// GET /tasks?status=Pending&dueDate=2026-08-30
router.get(
    '/',
    asyncHandler(async (req, res) => {
        const { filter, error } = buildFilter(req.query);
        if (error) return res.status(400).json(error);
        res.json(await Task.find(filter));
    })
);

// GET /tasks/:id
router.get(
    '/:id',
    asyncHandler(async (req, res) => {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).send('Task not found');
        res.json(task);
    })
);

// POST /tasks
router.post(
    '/',
    asyncHandler(async (req, res) => {
        const { title, description, status, dueDate } = req.body;
        if (!title || !description || !status || !dueDate) {
            return res.status(400).send('Title, description, status and dueDate are required');
        }
        const task = await Task.create({ title, description, status, dueDate });
        res.status(201).json(task);
    })
);

// PUT /tasks/:id
router.put(
    '/:id',
    asyncHandler(async (req, res) => {
        const { title, description, status, dueDate } = req.body;
        const task = await Task.findByIdAndUpdate(
            req.params.id,
            { title, description, status, dueDate },
            { new: true, runValidators: true }
        );
        if (!task) return res.status(404).send('Task not found');
        res.json(task);
    })
);

// PATCH /tasks/:id/title
router.patch(
    '/:id/title',
    asyncHandler(async (req, res) => {
        const { title } = req.body;
        if (!title) return res.status(400).send('Title is required');
        const task = await Task.findByIdAndUpdate(
            req.params.id,
            { title },
            { new: true, runValidators: true }
        );
        if (!task) return res.status(404).send('Task not found');
        res.json(task);
    })
);

// DELETE /tasks/:id
router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
        const task = await Task.findByIdAndDelete(req.params.id);
        if (!task) return res.status(404).send('Task not found');
        res.json({ message: 'Task deleted successfully', taskId: req.params.id });
    })
);

module.exports = router;
module.exports.buildFilter = buildFilter;
