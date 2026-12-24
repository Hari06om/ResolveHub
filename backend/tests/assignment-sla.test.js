import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { evaluateClock } from '../src/services/sla.service.js';
import {
  api,
  clearDatabase,
  createCategory,
  createTicketAs,
  createUser,
  Setting,
  setupDatabase,
  teardownDatabase,
  Ticket,
  User,
} from './helpers.js';

const HOUR = 60 * 60 * 1000;

describe('Workload-based assignment', () => {
  let employee;
  let admin;
  let category;

  before(setupDatabase);
  after(teardownDatabase);
  beforeEach(async () => {
    await clearDatabase();
    await Setting.create({ key: 'global', autoAssign: true });
    employee = await createUser({ role: 'employee' });
    admin = await createUser({ role: 'admin' });
    category = await createCategory();
  });

  it('assigns new incidents to the eligible agent with the lowest active workload', async () => {
    const busy = await createUser({ role: 'agent', name: 'Busy Agent' });
    const light = await createUser({ role: 'agent', name: 'Light Agent' });

    // Give the busy agent two active tickets and the light agent one resolved ticket
    await Setting.updateOne({}, { autoAssign: false });
    for (let i = 0; i < 2; i += 1) {
      const { body } = await createTicketAs(employee, category);
      await api().patch(`/api/tickets/${body.ticket._id}/assign`).set(admin.auth).send({ agentId: String(busy.user._id) });
    }
    const { body: done } = await createTicketAs(employee, category);
    await api().patch(`/api/tickets/${done.ticket._id}/assign`).set(admin.auth).send({ agentId: String(light.user._id) });
    await api().patch(`/api/tickets/${done.ticket._id}/status`).set(light.auth).send({ status: 'Resolved' });
    await Setting.updateOne({}, { autoAssign: true });

    const res = await createTicketAs(employee, category);
    assert.equal(res.status, 201);
    assert.equal(res.body.ticket.assignedTo.name, 'Light Agent'); // resolved tickets are not "active"
    assert.equal(res.body.ticket.status, 'Assigned');
  });

  it('skips deactivated and unavailable agents', async () => {
    await createUser({ role: 'agent', name: 'Inactive', isActive: false });
    await createUser({ role: 'agent', name: 'Away', isAvailable: false });
    await createUser({ role: 'agent', name: 'Eligible' });
    const res = await createTicketAs(employee, category);
    assert.equal(res.body.ticket.assignedTo.name, 'Eligible');
  });

  it('breaks ties by the oldest previous assignment, then by id', async () => {
    const recent = await createUser({ role: 'agent', name: 'Recent' });
    const older = await createUser({ role: 'agent', name: 'Older' });
    await User.updateOne({ _id: recent.user._id }, { lastAssignedAt: new Date() });
    await User.updateOne({ _id: older.user._id }, { lastAssignedAt: new Date(Date.now() - 5 * HOUR) });
    const first = await createTicketAs(employee, category);
    assert.equal(first.body.ticket.assignedTo.name, 'Older');
    // Older now has 1 active ticket, so the next one goes to Recent
    const second = await createTicketAs(employee, category);
    assert.equal(second.body.ticket.assignedTo.name, 'Recent');
  });

  it('leaves the ticket unassigned (and notifies admins) when no agent is eligible', async () => {
    const res = await createTicketAs(employee, category);
    assert.equal(res.body.ticket.assignedTo, null);
    assert.equal(res.body.ticket.status, 'Open');
    const notifications = await api().get('/api/notifications').set(admin.auth);
    assert.equal(notifications.body.unreadCount, 1);
  });

  it('supports admin auto-assign and rejects assignment of done tickets', async () => {
    await Setting.updateOne({}, { autoAssign: false });
    const agent = await createUser({ role: 'agent' });
    const { body } = await createTicketAs(employee, category);
    const res = await api().patch(`/api/tickets/${body.ticket._id}/assign`).set(admin.auth).send({ auto: true });
    assert.equal(res.status, 200);
    assert.equal(res.body.ticket.assignedTo._id, String(agent.user._id));

    await api().patch(`/api/tickets/${body.ticket._id}/status`).set(agent.auth).send({ status: 'Resolved' });
    const other = await createUser({ role: 'agent' });
    const again = await api().patch(`/api/tickets/${body.ticket._id}/assign`).set(admin.auth).send({ agentId: String(other.user._id) });
    assert.equal(again.status, 400);
  });

  it('rejects assignment to non-agents', async () => {
    await Setting.updateOne({}, { autoAssign: false });
    const { body } = await createTicketAs(employee, category);
    const res = await api().patch(`/api/tickets/${body.ticket._id}/assign`).set(admin.auth).send({ agentId: String(employee.user._id) });
    assert.equal(res.status, 400);
  });
});

describe('SLA calculation', () => {
  before(setupDatabase);
  after(teardownDatabase);
  beforeEach(clearDatabase);

  it('computes deadlines from configured calendar-hour targets', async () => {
    await Setting.create({ key: 'global', autoAssign: false });
    const employee = await createUser();
    const category = await createCategory();
    const startedAt = Date.now();
    const { body } = await createTicketAs(employee, category, { priority: 'Critical' });
    const created = new Date(body.ticket.createdAt).getTime();
    assert.ok(created >= startedAt - 1000);
    assert.equal(new Date(body.ticket.resolutionDeadline).getTime() - created, 2 * HOUR);
    assert.equal(new Date(body.ticket.responseDeadline).getTime() - created, 0.5 * HOUR);
  });

  it('uses updated targets for tickets created after a settings change', async () => {
    await Setting.create({ key: 'global', autoAssign: false });
    const admin = await createUser({ role: 'admin' });
    const employee = await createUser();
    const category = await createCategory();
    const sla = {
      Critical: { responseHours: 1, resolutionHours: 3 },
      High: { responseHours: 1, resolutionHours: 6 },
      Medium: { responseHours: 2, resolutionHours: 8 },
      Low: { responseHours: 4, resolutionHours: 24 },
    };
    const update = await api().put('/api/settings').set(admin.auth).send({ sla });
    assert.equal(update.status, 200);
    const { body } = await createTicketAs(employee, category, { priority: 'High' });
    const created = new Date(body.ticket.createdAt).getTime();
    assert.equal(new Date(body.ticket.resolutionDeadline).getTime() - created, 6 * HOUR);

    const invalid = await api()
      .put('/api/settings')
      .set(admin.auth)
      .send({ sla: { ...sla, Low: { responseHours: 10, resolutionHours: 5 } } });
    assert.equal(invalid.status, 400);
  });

  it('evaluates clock state at boundary conditions', () => {
    const start = new Date('2026-01-01T00:00:00Z');
    const deadline = new Date('2026-01-01T04:00:00Z'); // 4h window, due soon in final hour
    const at = (iso) => new Date(iso);

    assert.equal(evaluateClock({ start, deadline, now: at('2026-01-01T02:59:59Z') }).state, 'on_track');
    assert.equal(evaluateClock({ start, deadline, now: at('2026-01-01T03:00:00Z') }).state, 'due_soon');
    assert.equal(evaluateClock({ start, deadline, now: at('2026-01-01T04:00:00Z') }).state, 'due_soon');
    assert.equal(evaluateClock({ start, deadline, now: at('2026-01-01T04:00:01Z') }).state, 'breached');
    assert.equal(evaluateClock({ start, deadline, completedAt: deadline }).state, 'met');
    assert.equal(evaluateClock({ start, deadline, completedAt: at('2026-01-01T04:00:01Z') }).state, 'breached');
  });

  it('reports overdue tickets in dashboards and the SLA monitor', async () => {
    await Setting.create({ key: 'global', autoAssign: false });
    const admin = await createUser({ role: 'admin' });
    const employee = await createUser();
    const category = await createCategory();
    const { body } = await createTicketAs(employee, category, { priority: 'Critical' });
    // Simulate time passing: move the ticket 3 hours into the past.
    const past = new Date(Date.now() - 3 * HOUR);
    await Ticket.collection.updateOne(
      { _id: Ticket.castObject({ _id: body.ticket._id })._id },
      { $set: { createdAt: past, resolutionDeadline: new Date(past.getTime() + 2 * HOUR), responseDeadline: new Date(past.getTime() + 0.5 * HOUR) } },
    );

    const dashboard = await api().get('/api/dashboard/admin').set(admin.auth);
    assert.equal(dashboard.body.counts.overdue, 1);
    const monitor = await api().get('/api/sla?state=breached').set(admin.auth);
    assert.equal(monitor.body.summary.breached, 1);
    assert.equal(monitor.body.items[0].sla.resolution.state, 'breached');
    const list = await api().get('/api/tickets?sla=breached').set(admin.auth);
    assert.equal(list.body.items.length, 1);
  });
});
