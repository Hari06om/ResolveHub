/**
 * Zero-setup development server: starts an in-memory MongoDB, seeds demo data
 * and runs the API. Data is lost when the process stops. Use `npm run dev`
 * with a real MONGO_URI for persistent data.
 */
import crypto from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { createApp } from '../src/app.js';
import { DEMO_ACCOUNTS, seedDatabase } from './seedData.js';

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = crypto.randomBytes(48).toString('hex');
  console.log('JWT_SECRET not set: generated a temporary secret for this session.');
}

const mongo = await MongoMemoryServer.create();
await connectDB(mongo.getUri('resolvehub'));
await seedDatabase();

createApp().listen(env.port, () => {
  console.log(`\nResolveHub API (in-memory MongoDB) on http://localhost:${env.port}`);
  console.log('Demo accounts:');
  for (const [role, account] of Object.entries(DEMO_ACCOUNTS)) {
    console.log(`  ${role.padEnd(9)} ${account.email} / ${account.password}`);
  }
});

const stop = async () => {
  await mongo.stop();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
