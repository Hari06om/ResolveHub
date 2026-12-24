import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, before, beforeEach, describe, it } from 'node:test';
import {
  ActivityLog,
  api,
  clearDatabase,
  createCategory,
  createTicketAs,
  createUser,
  Notification,
  Setting,
  setupDatabase,
  teardownDatabase,
} from './helpers.js';

describe('Incident workflow and authorisation', () => {
  let employee;
  let otherEmployee;
  let agent;
  let otherAgent;
  let admin;
  let category;

  before(setupDatabase);
  after(async () => {
    await teardownDatabase();
    fs.rmSync('tests/.uploads', { recursive: true, force: true });
  });
  beforeEach(async () => {
    await clearDatabase();
    await Setting.create({ key: 'global', autoAssign: false });
    employee = await createUser({ role: 'employee' });
    otherEmployee = await createUser({ role: 'employee' });
    agent = await createUser({ role: 'agent' });
    otherAgent = await createUser({ role: 'agent' });
    admin = await createUser({ role: 'admin' });
    category = await createCategory();
  });

  it('runs the full employee → admin → agent → resolution workflow', async () => {
    // 1. Employee creates an incident
    const created = await createTicketAs(employee, category);
    assert.equal(created.status, 201);
    const ticket = created.body.ticket;
    assert.match(ticket.reference, /^RH-\d+$/);
    assert.equal(ticket.status, 'Open');
    assert.ok(ticket.responseDeadline && ticket.resolutionDeadline);

    // 2. Admin assigns it to an agent
    const assigned = await api().patch(`/api/tickets/${ticket._id}/assign`).set(admin.auth).send({ agentId: String(agent.user._id) });
    assert.equal(assigned.status, 200);
    assert.equal(assigned.body.ticket.status, 'Assigned');
    assert.equal(assigned.body.ticket.assignedTo._id, String(agent.user._id));

    // 3. Agent works it: in progress, public reply, internal note, resolve
    const progress = await api().patch(`/api/tickets/${ticket._id}/status`).set(agent.auth).send({ status: 'In Progress' });
    assert.equal(progress.status, 200);
    assert.ok(progress.body.ticket.firstResponseAt);

    const reply = await api().post(`/api/tickets/${ticket._id}/comments`).set(agent.auth).send({ message: 'Please restart the client.' });
    assert.equal(reply.status, 201);
    const note = await api()
      .post(`/api/tickets/${ticket._id}/comments`)
      .set(agent.auth)
      .send({ message: 'Suspect certificate expiry.', isInternal: true });
    assert.equal(note.status, 201);
    assert.equal(note.body.comment.isInternal, true);

    const resolved = await api().patch(`/api/tickets/${ticket._id}/status`).set(agent.auth).send({ status: 'Resolved' });
    assert.equal(resolved.status, 200);
    assert.ok(resolved.body.ticket.resolvedAt);
    assert.equal(resolved.body.ticket.sla.resolution.state, 'met');

    // 4. Employee sees the status but never the internal note
    const view = await api().get(`/api/tickets/${ticket._id}`).set(employee.auth);
    assert.equal(view.status, 200);
    assert.equal(view.body.ticket.status, 'Resolved');
    assert.equal(view.body.comments.length, 1);
    assert.ok(view.body.comments.every((c) => !c.isInternal));
    assert.ok(view.body.activity.every((a) => !a.isInternal));
    assert.deepEqual(view.body.permissions.allowedStatuses.sort(), ['Closed', 'In Progress']);

    // Staff see both comments
    const staffView = await api().get(`/api/tickets/${ticket._id}`).set(agent.auth);
    assert.equal(staffView.body.comments.length, 2);

    // 5. Employee confirms and closes
    const closed = await api().patch(`/api/tickets/${ticket._id}/status`).set(employee.auth).send({ status: 'Closed' });
    assert.equal(closed.status, 200);
    assert.ok(closed.body.ticket.closedAt);

    // 6. Timeline records each key change
    const actions = (await ActivityLog.find({ ticket: ticket._id }).sort({ createdAt: 1 })).map((a) => a.action);
    for (const expected of ['created', 'assigned', 'status_changed', 'comment_added', 'resolved', 'closed']) {
      assert.ok(actions.includes(expected), `missing ${expected}`);
    }

    // 7. Notifications were sent to the right people
    assert.ok(await Notification.exists({ recipient: agent.user._id, type: 'ticket_assigned' }));
    assert.ok(await Notification.exists({ recipient: employee.user._id, type: 'status_changed' }));

    // Closed tickets accept no more replies
    const late = await api().post(`/api/tickets/${ticket._id}/comments`).set(employee.auth).send({ message: 'Thanks!' });
    assert.equal(late.status, 400);
  });

  it("prevents an employee from viewing another employee's ticket", async () => {
    const { body } = await createTicketAs(employee, category);
    const res = await api().get(`/api/tickets/${body.ticket._id}`).set(otherEmployee.auth);
    assert.equal(res.status, 403);
    assert.equal(res.body.ticket, undefined);

    const list = await api().get('/api/tickets').set(otherEmployee.auth);
    assert.equal(list.body.pagination.total, 0);
  });

  it('prevents employees from adding internal notes', async () => {
    const { body } = await createTicketAs(employee, category);
    const res = await api()
      .post(`/api/tickets/${body.ticket._id}/comments`)
      .set(employee.auth)
      .send({ message: 'sneaky', isInternal: true });
    assert.equal(res.status, 403);
  });

  it('prevents agents from performing admin actions', async () => {
    const { body } = await createTicketAs(employee, category);
    const assign = await api().patch(`/api/tickets/${body.ticket._id}/assign`).set(agent.auth).send({ agentId: String(agent.user._id) });
    assert.equal(assign.status, 403);
    assert.equal((await api().get('/api/users').set(agent.auth)).status, 403);
    assert.equal((await api().get('/api/reports').set(agent.auth)).status, 403);
    assert.equal((await api().put('/api/settings').set(agent.auth).send({ autoAssign: true })).status, 403);
    assert.equal((await api().post('/api/categories').set(agent.auth).send({ name: 'Nope' })).status, 403);
  });

  it("prevents agents from accessing or changing tickets assigned to someone else", async () => {
    const { body } = await createTicketAs(employee, category);
    await api().patch(`/api/tickets/${body.ticket._id}/assign`).set(admin.auth).send({ agentId: String(agent.user._id) });
    assert.equal((await api().get(`/api/tickets/${body.ticket._id}`).set(otherAgent.auth)).status, 403);
    const status = await api().patch(`/api/tickets/${body.ticket._id}/status`).set(otherAgent.auth).send({ status: 'In Progress' });
    assert.equal(status.status, 403);
  });

  it('only allows employees to create tickets', async () => {
    const res = await createTicketAs(agent, category);
    assert.equal(res.status, 403);
  });

  it('lets an agent view and claim an unassigned ticket, then blocks double claims', async () => {
    const { body } = await createTicketAs(employee, category);
    const queue = await api().get('/api/tickets?scope=unassigned').set(agent.auth);
    assert.equal(queue.body.items.length, 1);

    const claim = await api().patch(`/api/tickets/${body.ticket._id}/claim`).set(agent.auth);
    assert.equal(claim.status, 200);
    assert.equal(claim.body.ticket.assignedTo._id, String(agent.user._id));

    const second = await api().patch(`/api/tickets/${body.ticket._id}/claim`).set(otherAgent.auth);
    assert.equal(second.status, 403); // no longer visible to the other agent
  });

  it('enforces valid status transitions', async () => {
    const { body } = await createTicketAs(employee, category);
    const id = body.ticket._id;
    // Cannot resolve an unassigned ticket
    assert.equal((await api().patch(`/api/tickets/${id}/status`).set(admin.auth).send({ status: 'Resolved' })).status, 400);
    // "Assigned" is reached only by assignment
    assert.equal((await api().patch(`/api/tickets/${id}/status`).set(admin.auth).send({ status: 'Assigned' })).status, 400);
    await api().patch(`/api/tickets/${id}/assign`).set(admin.auth).send({ agentId: String(agent.user._id) });
    // Agents cannot close
    assert.equal((await api().patch(`/api/tickets/${id}/status`).set(agent.auth).send({ status: 'Closed' })).status, 400);
    // Employees cannot move an active ticket
    assert.equal((await api().patch(`/api/tickets/${id}/status`).set(employee.auth).send({ status: 'In Progress' })).status, 403);
    // Invalid enum value
    assert.equal((await api().patch(`/api/tickets/${id}/status`).set(agent.auth).send({ status: 'Done' })).status, 400);
  });

  it('lets the requester reopen a resolved ticket', async () => {
    const { body } = await createTicketAs(employee, category);
    const id = body.ticket._id;
    await api().patch(`/api/tickets/${id}/assign`).set(admin.auth).send({ agentId: String(agent.user._id) });
    await api().patch(`/api/tickets/${id}/status`).set(agent.auth).send({ status: 'Resolved' });
    const reopened = await api().patch(`/api/tickets/${id}/status`).set(employee.auth).send({ status: 'In Progress' });
    assert.equal(reopened.status, 200);
    assert.equal(reopened.body.ticket.resolvedAt, null);
    assert.ok(await ActivityLog.exists({ ticket: id, action: 'reopened' }));
  });

  it('recalculates SLA deadlines when priority changes', async () => {
    const { body } = await createTicketAs(employee, category, { priority: 'Low' });
    const before = new Date(body.ticket.resolutionDeadline);
    const res = await api().patch(`/api/tickets/${body.ticket._id}`).set(admin.auth).send({ priority: 'Critical' });
    assert.equal(res.status, 200);
    const afterDeadline = new Date(res.body.ticket.resolutionDeadline);
    assert.equal(before - afterDeadline, 22 * 60 * 60 * 1000); // 24h -> 2h
    assert.ok(await ActivityLog.exists({ ticket: body.ticket._id, action: 'priority_changed' }));
  });

  it('restricts which fields each role may edit', async () => {
    const { body } = await createTicketAs(employee, category);
    const id = body.ticket._id;
    assert.equal((await api().patch(`/api/tickets/${id}`).set(employee.auth).send({ title: 'Updated subject line' })).status, 200);
    await api().patch(`/api/tickets/${id}/assign`).set(admin.auth).send({ agentId: String(agent.user._id) });
    assert.equal((await api().patch(`/api/tickets/${id}`).set(agent.auth).send({ title: 'Agent rewrite' })).status, 403);
    assert.equal((await api().patch(`/api/tickets/${id}`).set(agent.auth).send({ priority: 'Critical' })).status, 200);
  });

  it('filters, searches and paginates the ticket list', async () => {
    await createTicketAs(employee, category, { title: 'Printer offline on floor 3', priority: 'Low' });
    await createTicketAs(employee, category, { title: 'Outlook keeps crashing', priority: 'Critical' });
    const created = await createTicketAs(employee, category, { title: 'Monitor flickering', priority: 'Medium' });

    const search = await api().get('/api/tickets?search=outlook').set(admin.auth);
    assert.equal(search.body.items.length, 1);
    const byRef = await api().get(`/api/tickets?search=${created.body.ticket.reference}`).set(admin.auth);
    assert.equal(byRef.body.items[0]._id, created.body.ticket._id);
    const filter = await api().get('/api/tickets?priority=Critical,Low').set(admin.auth);
    assert.equal(filter.body.items.length, 2);
    const sorted = await api().get('/api/tickets?sort=priority').set(admin.auth);
    assert.equal(sorted.body.items[0].priority, 'Critical');
    const paged = await api().get('/api/tickets?limit=2&page=2').set(admin.auth);
    assert.equal(paged.body.items.length, 1);
    assert.equal(paged.body.pagination.totalPages, 2);
    const unassigned = await api().get('/api/tickets?assignedTo=unassigned').set(admin.auth);
    assert.equal(unassigned.body.pagination.total, 3);
  });

  it('rejects invalid data: bad ids, unknown category, empty title', async () => {
    assert.equal((await api().get('/api/tickets/not-an-id').set(admin.auth)).status, 400);
    assert.equal((await api().get('/api/tickets/507f1f77bcf86cd799439011').set(admin.auth)).status, 404);

    const unknownCategory = await createTicketAs(employee, category, { category: '507f1f77bcf86cd799439011' });
    assert.equal(unknownCategory.status, 400);
    assert.equal(unknownCategory.body.details[0].field, 'category');

    const empty = await createTicketAs(employee, category, { title: '' });
    assert.equal(empty.status, 400);
    assert.ok(empty.body.details.some((d) => d.field === 'title'));

    const badAgent = await api().patch(`/api/tickets/507f1f77bcf86cd799439011/assign`).set(admin.auth).send({ agentId: 'x' });
    assert.equal(badAgent.status, 400);
  });

  it('stores an attachment and serves it only to users with ticket access', async () => {
    const res = await api()
      .post('/api/tickets')
      .set(employee.auth)
      .field('title', 'Error screenshot attached')
      .field('description', 'See the attached log output from the failing client.')
      .field('category', String(category._id))
      .field('priority', 'Medium')
      .attach('attachment', Buffer.from('error log line'), { filename: 'client.txt', contentType: 'text/plain' });
    assert.equal(res.status, 201);
    const [attachment] = res.body.ticket.attachments;
    assert.equal(attachment.originalName, 'client.txt');
    assert.equal(attachment.storedName, undefined);

    const url = `/api/tickets/${res.body.ticket._id}/attachments/${attachment._id}`;
    const download = await api().get(url).set(employee.auth);
    assert.equal(download.status, 200);
    assert.equal(download.text, 'error log line');
    assert.equal((await api().get(url).set(otherEmployee.auth)).status, 403);

    const badType = await api()
      .post('/api/tickets')
      .set(employee.auth)
      .field('title', 'Executable attached')
      .field('description', 'This should be rejected by the file filter.')
      .field('category', String(category._id))
      .attach('attachment', Buffer.from('MZ'), { filename: 'tool.exe', contentType: 'application/x-msdownload' });
    assert.equal(badType.status, 400);
  });
});
