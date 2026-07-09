const mongoose = require('mongoose');

const DEFAULT_MONGODB_URI = 'mongodb://127.0.0.1:27017/doc-share-web';

async function connectMongoDB() {
    const mongoUri = process.env.MONGODB_URI || DEFAULT_MONGODB_URI;

    mongoose.connection.on('connected', () => {
        console.log('MongoDB connected');
    });

    mongoose.connection.on('error', (error) => {
        console.error('MongoDB connection error:', error.message);
    });

    await mongoose.connect(mongoUri);
}

module.exports = {
    connectMongoDB
};
