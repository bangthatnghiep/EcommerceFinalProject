import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('sanitizeFilter', true);

export type DatabaseConnectionState = 'connected' | 'disconnected';

export async function connectDatabase(): Promise<boolean> {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log('[MongoDB] Connected cleanly to vietcraft_global.');
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(
      `[MongoDB] Could not connect (${message}). Server is running in degraded mode — start MongoDB with "npm run db:up".`
    );
    return false;
  }
}

export function getDatabaseStatus(): DatabaseConnectionState {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
