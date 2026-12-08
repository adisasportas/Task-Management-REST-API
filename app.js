const express = require('express');
const { errorHandler } = require('./middleware/errors');

const app = express();

app.use(express.json());

app.get('/ping', (req, res) => {
    res.send('Pong!');
});

app.use('/users', require('./routes/users'));
app.use('/tasks', require('./routes/tasks'));
app.use('/categories', require('./routes/categories'));

app.use((req, res) => res.status(404).send('Route not found'));
app.use(errorHandler);

module.exports = app;
