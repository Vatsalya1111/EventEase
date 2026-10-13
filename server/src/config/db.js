import mongoose from 'mongoose';
import { config } from './env.js';

let isConnected = false;

export const connectDB = async (uri = config.MONGODB_URI) => {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: true,
    });

    isConnected = true;
    console.log(`[Database] MongoDB connected successfully: ${conn.connection.host}/${conn.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error('[Database] MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[Database] MongoDB disconnected');
      isConnected = false;
    });

    return conn.connection;
  } catch (error) {
    console.error(`[Database] Failed to connect to MongoDB: ${error.message}`);
    // If not in test mode, we log instructions for MongoDB setup
    if (config.NODE_ENV !== 'test') {
      console.error('[Database] Ensure MongoDB is running locally (e.g. mongodb://localhost:27017/eventease) or configure MONGODB_URI in server/.env with your MongoDB Atlas connection string.');
    }
    throw error;
  }
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
    console.log('[Database] MongoDB disconnected cleanly');
  }
};
