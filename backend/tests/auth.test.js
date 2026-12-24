import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { api, clearDatabase, createUser, setupDatabase, teardownDatabase, User } from './helpers.js';

describe('Authentication', () => {
  before(setupDatabase);
  after(teardownDatabase);
  beforeEach(clearDatabase);

  const valid = { name: 'Alex Carter', email: 'Alex@Example.com', password: 'Secret123' };

  it('registers an employee, hashes the password and never returns the hash', async () => {
    const res = await api().post('/api/auth/register').send(valid);
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, 'employee');
    assert.equal(res.body.user.email, 'alex@example.com');
    assert.equal(res.body.user.passwordHash, undefined);

    const stored = await User.findOne({ email: 'alex@example.com' }).select('+passwordHash');
    assert.notEqual(stored.passwordHash, valid.password);
    assert.match(stored.passwordHash, /^\$2[aby]\$/);
  });

  it('rejects attempts to self-register with a privileged role', async () => {
    const res = await api().post('/api/auth/register').send({ ...valid, role: 'admin' });
    assert.equal(res.status, 400); // strict schema rejects unknown "role" field
    assert.equal(await User.countDocuments(), 0);
  });

  it('rejects a duplicate email with 409', async () => {
    await api().post('/api/auth/register').send(valid);
    const res = await api().post('/api/auth/register').send({ ...valid, email: 'alex@example.com' });
    assert.equal(res.status, 409);
    assert.equal(res.body.details[0].field, 'email');
  });

  it('rejects missing and invalid fields with field-level details', async () => {
    const res = await api().post('/api/auth/register').send({ email: 'not-an-email', password: 'short' });
    assert.equal(res.status, 400);
    const fields = res.body.details.map((d) => d.field);
    assert.ok(fields.includes('name'));
    assert.ok(fields.includes('email'));
    assert.ok(fields.includes('password'));
  });

  it('logs in with valid credentials', async () => {
    await api().post('/api/auth/register').send(valid);
    const res = await api().post('/api/auth/login').send({ email: valid.email, password: valid.password });
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.user.name, 'Alex Carter');
  });

  it('returns the same generic error for wrong password and unknown email', async () => {
    await api().post('/api/auth/register').send(valid);
    const wrong = await api().post('/api/auth/login').send({ email: valid.email, password: 'Wrong1234' });
    const unknown = await api().post('/api/auth/login').send({ email: 'nobody@example.com', password: 'Wrong1234' });
    assert.equal(wrong.status, 401);
    assert.equal(unknown.status, 401);
    assert.equal(wrong.body.message, unknown.body.message);
  });

  it('rejects protected routes without a token or with an invalid token', async () => {
    assert.equal((await api().get('/api/auth/me')).status, 401);
    const res = await api().get('/api/auth/me').set('Authorization', 'Bearer not.a.token');
    assert.equal(res.status, 401);
  });

  it('blocks deactivated users immediately, even with a valid token', async () => {
    const employee = await createUser();
    assert.equal((await api().get('/api/auth/me').set(employee.auth)).status, 200);
    await User.updateOne({ _id: employee.user._id }, { isActive: false });
    assert.equal((await api().get('/api/auth/me').set(employee.auth)).status, 401);
    const login = await api().post('/api/auth/login').send({ email: employee.user.email, password: 'Passw0rd!' });
    assert.equal(login.status, 403);
  });

  it('updates the profile and changes the password', async () => {
    const employee = await createUser();
    const profile = await api().patch('/api/auth/me').set(employee.auth).send({ name: 'New Name', department: 'Finance' });
    assert.equal(profile.status, 200);
    assert.equal(profile.body.user.name, 'New Name');

    const badCurrent = await api()
      .patch('/api/auth/me/password')
      .set(employee.auth)
      .send({ currentPassword: 'nope', newPassword: 'Another123' });
    assert.equal(badCurrent.status, 400);

    const ok = await api()
      .patch('/api/auth/me/password')
      .set(employee.auth)
      .send({ currentPassword: 'Passw0rd!', newPassword: 'Another123' });
    assert.equal(ok.status, 200);
    const relogin = await api().post('/api/auth/login').send({ email: employee.user.email, password: 'Another123' });
    assert.equal(relogin.status, 200);
  });

  it('only lets agents toggle availability', async () => {
    const employee = await createUser();
    const agent = await createUser({ role: 'agent' });
    assert.equal((await api().patch('/api/auth/me').set(employee.auth).send({ isAvailable: false })).status, 400);
    const res = await api().patch('/api/auth/me').set(agent.auth).send({ isAvailable: false });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.isAvailable, false);
  });
});
