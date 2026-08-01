import mongoose from 'mongoose';
import { config } from '../config';
import { logger } from '../shared';

/**
 * Connect to MongoDB with retry logic.
 */
export async function connectDatabase(): Promise<void> {
  try {
    await mongoose.connect(config.mongoUri, {
      dbName: config.mongoDbName,
    });
    logger.info(`MongoDB connected: ${config.mongoDbName}`);
  } catch (error) {
    logger.error('MongoDB connection failed:', error);
    process.exit(1);
  }

  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB connection error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });
}

/**
 * Gracefully disconnect from MongoDB.
 */
export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  logger.info('MongoDB disconnected gracefully');
}
