import { assertRequiredEnv, env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { Setting } from './models/index.js';

async function start() {
  assertRequiredEnv();
  await connectDB(env.mongoUri);
  await Setting.getGlobal(); // ensure configuration document exists
  console.log('MongoDB connected');

  const server = createApp().listen(env.port, () => {
    console.log(`ResolveHub API listening on http://localhost:${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received, shutting down`);
    server.close();
    await disconnectDB();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

/** True when MongoDB could not be reached at all (nothing listening / host unknown). */
const isDatabaseUnreachable = (error) =>
  /ECONNREFUSED|ENOTFOUND|ETIMEDOUT|Server selection timed out/i.test(`${error?.message} ${error?.cause?.message ?? ''}`);

start().catch((error) => {
  console.error('Failed to start server:', error.message);
  if (isDatabaseUnreachable(error)) {
    const target = (env.mongoUri || '').replace(/\/\/[^@/]*@/, '//***@'); // hide credentials
    console.error(
      `\nMongoDB is not reachable at ${target}.\n` +
        'Fix it one of these ways:\n' +
        '  • Start a local MongoDB (macOS: brew services start mongodb-community)\n' +
        '  • Put a MongoDB Atlas connection string in MONGO_URI in backend/.env\n' +
        '  • Or run "npm run dev:demo" from the repo root for a temporary in-memory database\n',
    );
  }
  process.exit(1);
});
