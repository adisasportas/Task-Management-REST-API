const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const Task = require('../models/Task');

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


// Get all tasks
// Optional filters:
// GET /tasks?status=Pending
// GET /tasks?dueDate=2026-08-30
// GET /tasks?status=Pending&dueDate=2026-08-30
router.get('/', verifyToken, async (req, res) => {
    try {
        const { status, dueDate } = req.query;
        const filter = {};

        if (status) {
            const allowedStatuses = [
                'Pending',
                'InProgress',
                'Completed'
            ];

            const normalizedStatus = allowedStatuses.find(
                item => item.toLowerCase() === status.toLowerCase()
            );

            if (!normalizedStatus) {
                return res.status(400).json({
                    message: 'Invalid status',
                    allowedStatuses
                });
            }

            filter.status = normalizedStatus;
        }

        if (dueDate) {
            const date = new Date(dueDate);

            if (Number.isNaN(date.getTime())) {
                return res.status(400).send('Invalid dueDate');
            }

            date.setHours(0, 0, 0, 0);

            const nextDay = new Date(date);
            nextDay.setDate(nextDay.getDate() + 1);

            filter.dueDate = {
                $gte: date,
                $lt: nextDay
            };
        }

        const tasks = await Task.find(filter);

        res.json(tasks);
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
});


// Get a task by ID
// GET /tasks/:id
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).send('Task not found');
        }

        res.json(task);
    } catch (err) {
        console.error(err);
        res.status(400).send('Invalid task ID');
    }
});


// Create a new task
// POST /tasks
router.post('/', verifyToken, async (req, res) => {
    try {
        const {
            title,
            description,
            status,
            dueDate
        } = req.body;

        if (!title || !description || !status || !dueDate) {
            return res.status(400).send(
                'Title, description, status and dueDate are required'
            );
        }

        const newTask = new Task({
            title,
            description,
            status,
            dueDate
        });

        await newTask.save();

        res.status(201).json(newTask);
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


// Update a task
// PUT /tasks/:id
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const {
            title,
            description,
            status,
            dueDate
        } = req.body;

        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            {
                title,
                description,
                status,
                dueDate
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).send('Task not found');
        }

        res.json(updatedTask);
    } catch (err) {
        console.error(err);

        if (err.name === 'ValidationError') {
            return res.status(400).send(
                `Validation Error: ${err.message}`
            );
        }

        res.status(400).send('Unable to update task');
    }
});


// Update only the task title
// PATCH /tasks/:id/title
router.patch('/:id/title', verifyToken, async (req, res) => {
    try {
        const { title } = req.body;

        if (!title) {
            return res.status(400).send('Title is required');
        }

        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            { title },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).send('Task not found');
        }

        res.json(updatedTask);
    } catch (err) {
        console.error(err);
        res.status(400).send('Unable to update task title');
    }
});


// Delete a task
// DELETE /tasks/:id
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const deletedTask = await Task.findByIdAndDelete(
            req.params.id
        );

        if (!deletedTask) {
            return res.status(404).send('Task not found');
        }

        res.json({
            message: 'Task deleted successfully',
            taskId: req.params.id
        });
    } catch (err) {
        console.error(err);
        res.status(400).send('Invalid task ID');
    }
});


module.exports = router;
