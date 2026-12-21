// apps/server/src/lib/db.ts
// MongoDB connection helper.

import mongoose from 'mongoose';
import { logger } from './logger.js';
import { PendingRegistration } from '../models/PendingRegistration.js';
import { Session } from '../models/Session.js';
import { User } from '../models/User.js';
import { VerificationToken } from '../models/VerificationToken.js';

export async function connectDb(uri: string): Promise<void> {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5_000 });
  logger.info('MongoDB connected');
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect();
}

/** Builds the unique and TTL indexes of the authentication collections. */
export async function ensureAuthIndexes(): Promise<void> {
  await Promise.all([
    User.init(),
    PendingRegistration.init(),
    VerificationToken.init(),
    Session.init(),
  ]);
}
