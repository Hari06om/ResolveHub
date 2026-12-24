/**
 * Seeds the database configured in MONGO_URI with demo data.
 *   npm run seed            -> seeds only if the database has no users
 *   npm run seed -- --reset -> drops the database and reseeds
 */
import { assertRequiredEnv, env } from '../src/config/env.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { DEMO_ACCOUNTS, seedDatabase } from './seedData.js';

const reset = process.argv.includes('--reset');

try {
  assertRequiredEnv(['MONGO_URI']);
  await connectDB(env.mongoUri);
  const result = await seedDatabase({ reset });
  if (!result.skipped) {
    console.log('\nDemo accounts:');
    for (const [role, account] of Object.entries(DEMO_ACCOUNTS)) {
      console.log(`  ${role.padEnd(9)} ${account.email} / ${account.password}`);
    }
  }
} catch (error) {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
