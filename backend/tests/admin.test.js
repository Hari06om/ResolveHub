import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import {
  ActivityLog,
  api,
  clearDatabase,
  createCategory,
  createTicketAs,
  createUser,
  Setting,
  setupDatabase,
  teardownDatabase,
} from './helpers.js';

describe('Administration, dashboards and notifications', () => {
  let admin;
  let employee;

  before(setupDatabase);
  after(teardownDatabase);
  beforeEach(async () => {
    await clearDatabase();
    await Setting.create({ key: 'global', autoAssign: false });
    admin = await createUser({ role: 'admin' });
    employee = await createUser({ role: 'employee' });
  });

  it('lets admins provision agents and manage accounts', async () => {
    const created = await api()
      .post('/api/users')
      .set(admin.auth)
      .send({ name: 'New Agent', email: 'agent@example.com', password: 'Agent1234', role: 'agent' });
    assert.equal(created.status, 201);
    assert.equal(created.body.user.role, 'agent');

    const list = await api().get('/api/users?role=agent').set(admin.auth);
    assert.equal(list.body.items.length, 1);

    const deactivated = await api().patch(`/api/users/${created.body.user._id}`).set(admin.auth).send({ isActive: false });
    assert.equal(deactivated.body.user.isActive, false);
    const login = await api().post('/api/auth/login').send({ email: 'agent@example.com', password: 'Agent1234' });
    assert.equal(login.status, 403);
  });

  it('protects the last admin and prevents self-deactivation', async () => {
    const self = await api().patch(`/api/users/${admin.user._id}`).set(admin.auth).send({ isActive: false });
    assert.equal(self.status, 400);
    const role = await api().patch(`/api/users/${admin.user._id}`).set(admin.auth).send({ role: 'employee' });
    assert.equal(role.status, 400);
  });

  it('blocks demoting an agent who still has active tickets', async () => {
    const agent = await createUser({ role: 'agent' });
    const category = await createCategory();
    const { body } = await createTicketAs(employee, category);
    await api().patch(`/api/tickets/${body.ticket._id}/assign`).set(admin.auth).send({ agentId: String(agent.user._id) });
    const res = await api().patch(`/api/users/${agent.user._id}`).set(admin.auth).send({ role: 'employee' });
    assert.equal(res.status, 400);
  });

  it('manages categories and hides inactive ones from the ticket form', async () => {
    const created = await api().post('/api/categories').set(admin.auth).send({ name: 'Telephony', description: 'Desk phones' });
    assert.equal(created.status, 201);
    const duplicate = await api().post('/api/categories').set(admin.auth).send({ name: 'telephony' });
    assert.equal(duplicate.status, 409);

    await api().patch(`/api/categories/${created.body.category._id}`).set(admin.auth).send({ isActive: false });
    const forEmployee = await api().get('/api/categories').set(employee.auth);
    assert.equal(forEmployee.body.items.length, 0);
    const forAdmin = await api().get('/api/categories?includeInactive=true').set(admin.auth);
    assert.equal(forAdmin.body.items.length, 1);

    const rejected = await createTicketAs(employee, created.body.category);
    assert.equal(rejected.status, 400);
  });

  it('returns role-specific dashboards based on persisted data', async () => {
    const category = await createCategory();
    await createTicketAs(employee, category);
    await createTicketAs(employee, category, { priority: 'Critical' });

    const employeeDash = await api().get('/api/dashboard/employee').set(employee.auth);
    assert.equal(employeeDash.status, 200);
    assert.equal(employeeDash.body.counts.awaiting, 2);
    assert.equal(employeeDash.body.recent.length, 2);

    const adminDash = await api().get('/api/dashboard/admin').set(admin.auth);
    assert.equal(adminDash.body.counts.total, 2);
    assert.equal(adminDash.body.counts.unassigned, 2);
    assert.equal(adminDash.body.byPriority.find((p) => p.priority === 'Critical').count, 1);

    assert.equal((await api().get('/api/dashboard/admin').set(employee.auth)).status, 403);
    assert.equal((await api().get('/api/dashboard/superuser').set(employee.auth)).status, 400);
  });

  it('builds reports for a labelled date range', async () => {
    const category = await createCategory();
    await createTicketAs(employee, category);
    const today = new Date().toISOString().slice(0, 10);
    const res = await api().get(`/api/reports?from=${today}&to=${today}`).set(admin.auth);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.range, { from: today, to: today, days: 1, timezone: 'UTC' });
    assert.equal(res.body.summary.created, 1);
    assert.equal(res.body.daily.length, 1);

    const reversed = await api().get('/api/reports?from=2026-02-01&to=2026-01-01').set(admin.auth);
    assert.equal(reversed.status, 400);
  });

  it('lists, reads and bulk-reads notifications for the current user only', async () => {
    const agent = await createUser({ role: 'agent' });
    const category = await createCategory();
    const { body } = await createTicketAs(employee, category);
    await api().patch(`/api/tickets/${body.ticket._id}/assign`).set(admin.auth).send({ agentId: String(agent.user._id) });

    const list = await api().get('/api/notifications').set(agent.auth);
    assert.equal(list.body.unreadCount, 1);
    const [notification] = list.body.items;
    assert.equal(notification.ticket.ticketNumber, body.ticket.ticketNumber);

    // Another user cannot mark it as read
    assert.equal((await api().patch(`/api/notifications/${notification._id}/read`).set(employee.auth)).status, 404);
    assert.equal((await api().patch(`/api/notifications/${notification._id}/read`).set(agent.auth)).status, 200);

    const employeeList = await api().get('/api/notifications').set(employee.auth);
    assert.ok(employeeList.body.unreadCount >= 1);
    const all = await api().patch('/api/notifications/read-all').set(employee.auth);
    assert.ok(all.body.updated >= 1);
    assert.equal((await api().get('/api/notifications').set(employee.auth)).body.unreadCount, 0);
  });

  it('keeps the activity log append-only', async () => {
    const category = await createCategory();
    const { body } = await createTicketAs(employee, category);
    await assert.rejects(ActivityLog.updateOne({ ticket: body.ticket._id }, { action: 'closed' }), /append-only/);
    await assert.rejects(ActivityLog.deleteMany({ ticket: body.ticket._id }), /append-only/);
  });

  it('returns JSON errors for unknown routes and malformed JSON', async () => {
    const missing = await api().get('/api/nope');
    assert.equal(missing.status, 404);
    const malformed = await api().post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":');
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.message, 'Malformed JSON request body.');
  });
});
