const express = require('express');

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

app.get('/ping', (req, res) => {
    res.send('Pong!');
});

app.use('/users', require('./routes/usersRoutes'));
app.use('/tasks', require('./routes/Taskroutes'));
app.use('/categories', require('./routes/CategoriesRoutes'));

module.exports = app;
