import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import {
  connectToMongoDB,
  disconnectFromMongoDB,
  ensureAuthIndexes,
  getMongoClient,
  connectDb,
  disconnectDb,
} from '../src/lib/db.js';

describe('MongoDB Connection & Atlas Setup', () => {
  let mongod: MongoMemoryServer;
  let uri: string;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    uri = mongod.getUri();
  });

  afterAll(async () => {
    await disconnectFromMongoDB();
    await mongod.stop();
  });

  it('connects to MongoDB using connectToMongoDB and returns MongoClient', async () => {
    const client = await connectToMongoDB(uri);
    expect(client).toBeDefined();
    expect(mongoose.connection.readyState).toBe(1); // 1 = connected
  });

  it('getMongoClient returns the active MongoClient instance', () => {
    const client = getMongoClient();
    expect(client).toBeDefined();
  });

  it('ensures all collections indexes cleanly without errors', async () => {
    await expect(ensureAuthIndexes()).resolves.not.toThrow();
  });

  it('disconnectFromMongoDB cleanly closes the connection', async () => {
    await disconnectFromMongoDB();
    expect(mongoose.connection.readyState).toBe(0); // 0 = disconnected
  });

  it('connectDb and disconnectDb work as backward-compatible aliases', async () => {
    const client = await connectDb(uri);
    expect(client).toBeDefined();
    expect(mongoose.connection.readyState).toBe(1);
    await disconnectDb();
    expect(mongoose.connection.readyState).toBe(0);
  });
});
