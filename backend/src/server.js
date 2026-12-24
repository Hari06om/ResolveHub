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

start().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
