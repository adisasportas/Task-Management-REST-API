const mongoose = require('mongoose');

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';
const options = { dbName: process.env.DB_NAME || 'finalproject' };

function connect() {
    return mongoose.connect(mongoUrl, options);
}

function disconnect() {
    return mongoose.connection.close();
}

module.exports = { connect, disconnect };
