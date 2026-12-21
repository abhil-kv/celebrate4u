// apps/server/src/lib/db.ts
// Production MongoDB Atlas connection helper using Mongoose and the Node.js driver.

import mongoose from 'mongoose';
import type { MongoClient } from 'mongodb';
import { logger } from './logger.js';
import { env } from './env.js';
import { PendingRegistration } from '../models/PendingRegistration.js';
import { Session } from '../models/Session.js';
import { User } from '../models/User.js';
import { VerificationToken } from '../models/VerificationToken.js';
import { Invitation } from '../models/Invitation.js';
import { Draft } from '../models/Draft.js';
import { View } from '../models/View.js';
import { Asset } from '../models/Asset.js';

// Setup connection lifecycle event handlers for production observability
mongoose.connection.on('connected', () => {
  logger.info('You successfully connected to MongoDB Atlas!');
});

mongoose.connection.on('error', (err) => {
  logger.error({ err }, 'MongoDB connection error');
});

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  logger.info('MongoDB reconnected');
});

/**
 * Connect to MongoDB Atlas (or configured MONGO_URI).
 * Accepts an optional URI string, defaulting to env.MONGO_URI.
 * Returns the underlying native MongoClient for direct driver operations if needed.
 */
export async function connectToMongoDB(uri?: string): Promise<MongoClient> {
  const connectionUri = uri || env.MONGO_URI;

  if (mongoose.connection.readyState === 1) {
    logger.debug('MongoDB already connected');
    return mongoose.connection.getClient();
  }

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(connectionUri, {
      serverSelectionTimeoutMS: 5_000,
      maxPoolSize: 20,
      minPoolSize: 2,
      socketTimeoutMS: 45_000,
      autoIndex: env.NODE_ENV !== 'production',
    });
    return mongoose.connection.getClient();
  } catch (err) {
    logger.error({ err }, 'Failed to connect to MongoDB');
    throw err;
  }
}

/** Alias for connectToMongoDB for backward compatibility. */
export const connectDb = connectToMongoDB;

/**
 * Disconnect from MongoDB on application termination.
 */
export async function disconnectFromMongoDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info('MongoDB connection closed cleanly');
  }
}

/** Alias for disconnectFromMongoDB for backward compatibility. */
export const disconnectDb = disconnectFromMongoDB;

/** Returns the native MongoClient instance. */
export function getMongoClient(): MongoClient {
  return mongoose.connection.getClient();
}

/** Builds the unique and TTL indexes of all core collections. */
export async function ensureAuthIndexes(): Promise<void> {
  await Promise.all([
    User.init(),
    PendingRegistration.init(),
    VerificationToken.init(),
    Session.init(),
    Invitation.init(),
    Draft.init(),
    View.init(),
    Asset.init(),
  ]);
  logger.info('Database indexes verified and ready');
}
