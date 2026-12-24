/**
 * Zero-setup development server: starts an in-memory MongoDB, seeds demo data
 * and runs the API. Data is lost when the process stops. Use `npm run dev`
 * with a real MONGO_URI for persistent data.
 */
import crypto from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server';

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = crypto.randomBytes(48).toString('hex');
  console.log('JWT_SECRET not set: generated a temporary secret for this session.');
}
// Demo convenience: reviewers switch accounts often. Production default stays at 20.
process.env.AUTH_RATE_LIMIT ??= '200';

// Imported after the environment is prepared (the rate limiter reads it at load).
const { connectDB } = await import('../src/config/db.js');
const { env } = await import('../src/config/env.js');
const { createApp } = await import('../src/app.js');
const { DEMO_ACCOUNTS, seedDatabase } = await import('./seedData.js');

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
