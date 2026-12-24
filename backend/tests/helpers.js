import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-hs256-signing';
process.env.AUTH_RATE_LIMIT = '1000';
process.env.UPLOAD_DIR = 'tests/.uploads';

const { createApp } = await import('../src/app.js');
const models = await import('../src/models/index.js');

export const { User, Category, Ticket, Comment, ActivityLog, Notification, Setting } = models;

let mongo;
export const app = createApp();
export const api = () => request(app);

export async function setupDatabase() {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all(Object.values(models).map((m) => m.syncIndexes()));
}

export async function teardownDatabase() {
  await mongoose.disconnect();
  await mongo?.stop();
}

export async function clearDatabase() {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((c) => c.deleteMany({})));
}

export async function createUser({ role = 'employee', name, email, password = 'Passw0rd!', ...rest } = {}) {
  const suffix = Math.random().toString(36).slice(2, 8);
  const user = await User.create({
    name: name ?? `${role} ${suffix}`,
    email: email ?? `${role}.${suffix}@example.com`,
    role,
    passwordHash: await User.hashPassword(password),
    ...rest,
  });
  const res = await api().post('/api/auth/login').send({ email: user.email, password });
  return { user, token: res.body.token, auth: { Authorization: `Bearer ${res.body.token}` } };
}

export async function createCategory(name = 'Hardware') {
  return Category.create({ name, description: `${name} issues` });
}

export async function createTicketAs(actor, category, overrides = {}) {
  const res = await api()
    .post('/api/tickets')
    .set(actor.auth)
    .send({
      title: 'VPN is not connecting',
      description: 'The VPN client fails to connect from home since this morning.',
      category: String(category._id),
      priority: 'High',
      ...overrides,
    });
  return res;
}
