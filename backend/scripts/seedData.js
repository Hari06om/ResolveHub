/**
 * Demo data for local development and screenshots. Creates users for every
 * role, categories, and a realistic history of tickets (with comments,
 * internal notes, activity and notifications) spread over the last 3 weeks so
 * dashboards, SLA monitoring and reports have real persisted data to show.
 *
 * Records are built through the Mongoose models (so defaults and validation
 * apply) and then inserted with explicit, back-dated timestamps.
 */
import mongoose from 'mongoose';
import {
  ActivityLog,
  Category,
  Comment,
  Counter,
  Notification,
  Setting,
  Ticket,
  User,
} from '../src/models/index.js';
import { computeDeadlines } from '../src/services/sla.service.js';
import { DEFAULT_SLA, STATUS } from '../src/utils/constants.js';
import { formatReference } from '../src/utils/helpers.js';

export const DEMO_ACCOUNTS = {
  admin: { email: 'admin@resolvehub.dev', password: 'Admin@123' },
  agent: { email: 'jordan@resolvehub.dev', password: 'Agent@123' },
  employee: { email: 'alex@resolvehub.dev', password: 'Employee@123' },
};

const USERS = [
  { key: 'admin', name: 'Morgan Reyes', email: 'admin@resolvehub.dev', role: 'admin', department: 'IT Operations', password: 'Admin@123' },
  { key: 'jordan', name: 'Jordan Lee', email: 'jordan@resolvehub.dev', role: 'agent', department: 'Service Desk', password: 'Agent@123' },
  { key: 'sam', name: 'Sam Patel', email: 'sam@resolvehub.dev', role: 'agent', department: 'Service Desk', password: 'Agent@123' },
  { key: 'priya', name: 'Priya Nair', email: 'priya@resolvehub.dev', role: 'agent', department: 'Infrastructure', password: 'Agent@123' },
  { key: 'alex', name: 'Alex Carter', email: 'alex@resolvehub.dev', role: 'employee', department: 'Finance', password: 'Employee@123' },
  { key: 'taylor', name: 'Taylor Kim', email: 'taylor@resolvehub.dev', role: 'employee', department: 'Marketing', password: 'Employee@123' },
  { key: 'riley', name: 'Riley Brooks', email: 'riley@resolvehub.dev', role: 'employee', department: 'Sales', password: 'Employee@123' },
];

const CATEGORIES = [
  { key: 'hardware', name: 'Hardware', description: 'Laptops, monitors, docks and peripherals' },
  { key: 'software', name: 'Software', description: 'Installation, licences and application errors' },
  { key: 'network', name: 'Network & VPN', description: 'Wi-Fi, VPN and connectivity problems' },
  { key: 'email', name: 'Email & Collaboration', description: 'Mailbox, calendar and chat tools' },
  { key: 'access', name: 'Access & Accounts', description: 'Passwords, MFA and permission requests' },
  { key: 'printing', name: 'Printing', description: 'Printers, scanners and print queues' },
  { key: 'other', name: 'Other', description: 'Anything that does not fit another category' },
];

/**
 * Ticket scenarios. hoursAgo = creation time; respondAfter / resolveAfter /
 * closeAfter are hours after creation. Final status drives which events exist.
 */
const TICKETS = [
  // --- Older, completed history (feeds reports and SLA compliance) ---
  { title: 'Laptop battery drains within an hour', description: 'My ThinkPad battery goes from 100% to empty in about an hour even with light use. It started after the last BIOS update.', category: 'hardware', priority: 'Medium', requester: 'alex', agent: 'jordan', status: STATUS.CLOSED, hoursAgo: 480, respondAfter: 1, resolveAfter: 6, closeAfter: 20 },
  { title: 'Cannot install Adobe Acrobat', description: 'The software centre shows "installation failed (0x80070643)" when I try to install Acrobat Pro for contract reviews.', category: 'software', priority: 'Low', requester: 'taylor', agent: 'sam', status: STATUS.CLOSED, hoursAgo: 456, respondAfter: 3, resolveAfter: 18, closeAfter: 30 },
  { title: 'VPN disconnects every 10 minutes', description: 'When working from home the VPN client drops the connection roughly every ten minutes and I have to re-authenticate.', category: 'network', priority: 'High', requester: 'riley', agent: 'priya', status: STATUS.RESOLVED, hoursAgo: 430, respondAfter: 0.5, resolveAfter: 3.5 },
  { title: 'Shared mailbox not showing in Outlook', description: 'I was granted access to the finance-ap shared mailbox yesterday but it does not appear in Outlook on desktop or web.', category: 'email', priority: 'Medium', requester: 'alex', agent: 'sam', status: STATUS.CLOSED, hoursAgo: 400, respondAfter: 1.5, resolveAfter: 7, closeAfter: 9 },
  { title: 'Account locked after password change', description: 'I changed my password this morning and now I get "account locked" on every device. I cannot access anything.', category: 'access', priority: 'Critical', requester: 'taylor', agent: 'jordan', status: STATUS.CLOSED, hoursAgo: 380, respondAfter: 0.2, resolveAfter: 1.2, closeAfter: 2 },
  { title: 'Third-floor printer jams constantly', description: 'The HP printer near the kitchen on floor 3 jams on almost every double-sided job. Several people have reported it.', category: 'printing', priority: 'Low', requester: 'riley', agent: 'priya', status: STATUS.CLOSED, hoursAgo: 350, respondAfter: 6, resolveAfter: 30, closeAfter: 40 },
  { title: 'Excel crashes when opening large files', description: 'Excel closes without an error when I open the quarterly forecast workbook (about 40 MB). Smaller files work.', category: 'software', priority: 'High', requester: 'alex', agent: 'jordan', status: STATUS.RESOLVED, hoursAgo: 300, respondAfter: 0.8, resolveAfter: 5.5 },
  { title: 'Request access to CRM reporting module', description: 'I need read access to the CRM reporting module for the regional sales dashboards. My manager has approved it.', category: 'access', priority: 'Medium', requester: 'riley', agent: 'sam', status: STATUS.CLOSED, hoursAgo: 260, respondAfter: 1, resolveAfter: 4, closeAfter: 12 },
  { title: 'External monitor flickers on dock', description: 'My second monitor flickers black every few seconds when connected through the USB-C dock. Direct HDMI works fine.', category: 'hardware', priority: 'Medium', requester: 'taylor', agent: 'priya', status: STATUS.RESOLVED, hoursAgo: 220, respondAfter: 2.5, resolveAfter: 10 },
  { title: 'Teams calls drop audio', description: 'Other participants stop hearing me after about 15 minutes in Teams calls. Rejoining fixes it temporarily.', category: 'email', priority: 'High', requester: 'alex', agent: 'sam', status: STATUS.CLOSED, hoursAgo: 190, respondAfter: 0.5, resolveAfter: 3, closeAfter: 6 },
  { title: 'Wi-Fi slow in meeting room B', description: 'Wi-Fi in meeting room B is extremely slow (under 1 Mbps). Video calls are unusable there.', category: 'network', priority: 'Medium', requester: 'riley', agent: 'priya', status: STATUS.RESOLVED, hoursAgo: 160, respondAfter: 1, resolveAfter: 7.5 },
  { title: 'MFA codes not arriving by SMS', description: 'I am not receiving MFA text messages when signing in to the HR portal. I have tried several times today.', category: 'access', priority: 'High', requester: 'taylor', agent: 'jordan', status: STATUS.RESOLVED, hoursAgo: 120, respondAfter: 0.4, resolveAfter: 2.5 },
  { title: 'Keyboard keys sticking', description: 'Several keys on my laptop keyboard (E, R and space) stick and repeat characters. Makes typing very difficult.', category: 'hardware', priority: 'Low', requester: 'alex', agent: 'priya', status: STATUS.RESOLVED, hoursAgo: 96, respondAfter: 5, resolveAfter: 26 },
  { title: 'Calendar invites show wrong time zone', description: 'Invites I send from Outlook appear one hour off for colleagues in other offices since the daylight-saving change.', category: 'email', priority: 'Medium', requester: 'riley', agent: 'jordan', status: STATUS.RESOLVED, hoursAgo: 72, respondAfter: 1.5, resolveAfter: 9 },
  // --- Active work (feeds queues, SLA monitor and dashboards) ---
  { title: 'VPN not connecting from hotel network', description: 'The VPN client fails with "TLS handshake failed" on the hotel network. I have a client presentation in a few hours and need the shared drive.', category: 'network', priority: 'Critical', requester: 'alex', agent: 'jordan', status: STATUS.IN_PROGRESS, hoursAgo: 1.6, respondAfter: 0.2 },
  { title: 'Printer offline for finance team', description: 'The finance printer shows as offline for everyone on the team. Invoices need to be printed and posted today.', category: 'printing', priority: 'High', requester: 'riley', agent: 'jordan', status: STATUS.IN_PROGRESS, hoursAgo: 1.5, respondAfter: 0.6 },
  { title: 'Email access issue on mobile', description: 'Outlook on my phone keeps asking for my password and then says it cannot connect. Desktop Outlook works.', category: 'email', priority: 'Medium', requester: 'alex', agent: 'sam', status: STATUS.ON_HOLD, hoursAgo: 5, respondAfter: 1 },
  { title: 'New starter laptop setup', description: 'Please prepare a laptop with the standard marketing image for a new starter joining on Monday.', category: 'hardware', priority: 'Low', requester: 'taylor', agent: 'priya', status: STATUS.ASSIGNED, hoursAgo: 3 },
  { title: 'Database client licence expired', description: 'DBeaver Enterprise says my licence has expired and I can no longer connect to the reporting database.', category: 'software', priority: 'High', requester: 'riley', agent: 'sam', status: STATUS.IN_PROGRESS, hoursAgo: 6, respondAfter: 0.7 },
  { title: 'Shared drive permissions missing', description: 'I can no longer open the Marketing/Campaigns folder on the shared drive. It says access denied since this morning.', category: 'access', priority: 'Medium', requester: 'taylor', agent: 'jordan', status: STATUS.ASSIGNED, hoursAgo: 7.2 },
  { title: 'Laptop overheating and fan noise', description: 'My laptop gets very hot and the fan is constantly loud, even when only a browser is open. It sometimes shuts down.', category: 'hardware', priority: 'Low', requester: 'alex', agent: 'priya', status: STATUS.IN_PROGRESS, hoursAgo: 10, respondAfter: 2 },
  { title: 'Unable to access payroll portal', description: 'The payroll portal shows a 403 error after login. I need to approve timesheets before the end of the day.', category: 'access', priority: 'High', requester: 'riley', agent: null, status: STATUS.OPEN, hoursAgo: 0.4 },
  { title: 'Request for second monitor', description: 'I would like to request a second monitor for my desk to work with large spreadsheets more efficiently.', category: 'hardware', priority: 'Low', requester: 'taylor', agent: null, status: STATUS.OPEN, hoursAgo: 2 },
  { title: 'Software update failing on Mac', description: 'macOS update to the latest version fails at 80% with "an error occurred while installing". Tried three times.', category: 'software', priority: 'Medium', requester: 'alex', agent: null, status: STATUS.OPEN, hoursAgo: 0.25 },
];

const COMMENTS = {
  'VPN not connecting from hotel network': [
    { author: 'jordan', after: 0.2, message: 'Thanks Alex — can you try switching the VPN protocol to TCP 443 in the client settings? Hotel networks often block UDP.' },
    { author: 'jordan', after: 0.3, internal: true, message: 'Likely captive portal / UDP block. If TCP fallback fails, issue a temporary split-tunnel profile.' },
    { author: 'alex', after: 0.5, message: 'Switched to TCP 443 — it gets further but still fails on the handshake.' },
  ],
  'Printer offline for finance team': [
    { author: 'jordan', after: 0.6, message: 'I can see the print server lost its connection to the device. Heading to the floor to check the network port.' },
    { author: 'jordan', after: 0.7, internal: true, message: 'Switch port 3/14 shows err-disabled. Raised with network team.' },
  ],
  'Email access issue on mobile': [
    { author: 'sam', after: 1, message: 'Could you confirm which phone and Outlook version you are using? Please also remove and re-add the account.' },
    { author: 'sam', after: 1.2, internal: true, message: 'On hold pending user reply; check conditional access logs if re-adding fails.' },
  ],
  'Database client licence expired': [
    { author: 'sam', after: 0.7, message: 'Our licence pool was renewed yesterday — I am reassigning a seat to your account now.' },
  ],
  'Laptop overheating and fan noise': [
    { author: 'priya', after: 2, message: 'Please drop the laptop at the IT bar tomorrow morning; we will clean the fans and re-apply thermal paste.' },
    { author: 'alex', after: 3, message: 'Will do, thanks!' },
  ],
  'VPN disconnects every 10 minutes': [
    { author: 'priya', after: 0.5, message: 'We pushed an updated VPN profile with a longer keep-alive. Please reconnect and let us know.' },
    { author: 'riley', after: 3, message: 'That fixed it — stable for the last couple of hours.' },
  ],
  'Excel crashes when opening large files': [
    { author: 'jordan', after: 0.8, internal: true, message: 'Known issue with 32-bit Office and large workbooks. Plan: migrate to 64-bit.' },
    { author: 'jordan', after: 5.5, message: 'I upgraded you to 64-bit Office. The forecast workbook should open normally now.' },
  ],
};

const HOUR = 60 * 60 * 1000;

async function buildAndInsert(Model, data) {
  const doc = new Model(data);
  await doc.validate();
  const raw = doc.toObject({ virtuals: false, depopulate: true });
  await Model.collection.insertOne(raw);
  return doc;
}

export async function seedDatabase({ reset = true, log = console.log } = {}) {
  if (reset) {
    await mongoose.connection.dropDatabase();
  } else if (await User.exists({})) {
    log('Database already contains users; skipping seed (use --reset to wipe and reseed).');
    return { skipped: true };
  }
  await Promise.all([User, Category, Ticket, Comment, ActivityLog, Notification, Setting, Counter].map((m) => m.syncIndexes()));

  await Setting.create({ key: 'global' });
  const sla = JSON.parse(JSON.stringify(DEFAULT_SLA));

  const users = {};
  for (const u of USERS) {
    users[u.key] = await User.create({
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department,
      passwordHash: await User.hashPassword(u.password),
    });
  }

  const categories = {};
  for (const c of CATEGORIES) {
    categories[c.key] = await Category.create({ name: c.name, description: c.description });
  }

  const now = Date.now();
  const ordered = [...TICKETS].sort((a, b) => b.hoursAgo - a.hoursAgo);
  let ticketNumber = 1000;
  const notifications = [];
  const lastAssigned = {};

  for (const t of ordered) {
    ticketNumber += 1;
    const createdAt = new Date(now - t.hoursAgo * HOUR);
    const at = (hours) => new Date(createdAt.getTime() + hours * HOUR);
    const agent = t.agent ? users[t.agent] : null;
    const requester = users[t.requester];
    const assignedAt = agent ? at(0.05) : null;
    const firstResponseAt = t.respondAfter !== undefined ? at(t.respondAfter) : null;
    const resolvedAt = t.resolveAfter !== undefined ? at(t.resolveAfter) : null;
    const closedAt = t.closeAfter !== undefined ? at(t.closeAfter) : null;
    const updatedAt = closedAt || resolvedAt || firstResponseAt || assignedAt || createdAt;

    const ticket = await buildAndInsert(Ticket, {
      ticketNumber,
      title: t.title,
      description: t.description,
      category: categories[t.category]._id,
      priority: t.priority,
      status: t.status,
      createdBy: requester._id,
      assignedTo: agent?._id ?? null,
      assignedAt,
      firstResponseAt,
      resolvedAt,
      closedAt,
      ...computeDeadlines(t.priority, createdAt, sla),
      createdAt,
      updatedAt,
    });
    const ref = formatReference(ticketNumber);

    const events = [{ performedBy: requester._id, action: 'created', newValue: t.priority, createdAt }];
    if (agent) {
      lastAssigned[t.agent] = assignedAt;
      events.push(
        { performedBy: null, action: 'assigned', newValue: `${agent.name} (auto-assigned by workload)`, createdAt: assignedAt },
        { performedBy: null, action: 'status_changed', previousValue: 'Open', newValue: 'Assigned', createdAt: assignedAt },
      );
      notifications.push({ recipient: agent._id, ticket: ticket._id, type: 'ticket_assigned', message: `${ref} "${t.title}" has been assigned to you.`, createdAt: assignedAt });
      notifications.push({ recipient: requester._id, ticket: ticket._id, type: 'ticket_assigned', message: `${ref} is now being handled by ${agent.name}.`, createdAt: assignedAt });
    }
    if (firstResponseAt && t.status !== STATUS.ASSIGNED) {
      events.push({ performedBy: agent._id, action: 'status_changed', previousValue: 'Assigned', newValue: 'In Progress', createdAt: firstResponseAt });
    }
    if (t.status === STATUS.ON_HOLD) {
      events.push({ performedBy: agent._id, action: 'status_changed', previousValue: 'In Progress', newValue: 'On Hold', createdAt: at(t.respondAfter + 0.3) });
    }
    if (resolvedAt) {
      events.push({ performedBy: agent._id, action: 'resolved', previousValue: 'In Progress', newValue: 'Resolved', createdAt: resolvedAt });
      notifications.push({ recipient: requester._id, ticket: ticket._id, type: 'status_changed', message: `${ref} "${t.title}" is now Resolved.`, createdAt: resolvedAt });
    }
    if (closedAt) {
      events.push({ performedBy: requester._id, action: 'closed', previousValue: 'Resolved', newValue: 'Closed', createdAt: closedAt });
    }

    for (const c of COMMENTS[t.title] ?? []) {
      const createdAtComment = at(c.after);
      await buildAndInsert(Comment, {
        ticket: ticket._id,
        author: users[c.author]._id,
        message: c.message,
        isInternal: Boolean(c.internal),
        createdAt: createdAtComment,
        updatedAt: createdAtComment,
      });
      events.push({
        performedBy: users[c.author]._id,
        action: 'comment_added',
        newValue: c.internal ? 'Internal note' : 'Public reply',
        isInternal: Boolean(c.internal),
        createdAt: createdAtComment,
      });
      if (!c.internal && c.author !== t.requester) {
        notifications.push({ recipient: requester._id, ticket: ticket._id, type: 'comment_added', message: `${users[c.author].name} replied on ${ref} "${t.title}".`, createdAt: createdAtComment });
      }
    }

    for (const event of events) {
      await buildAndInsert(ActivityLog, { ticket: ticket._id, ...event });
    }

    if (!agent) {
      notifications.push({ recipient: users.admin._id, ticket: ticket._id, type: 'ticket_created', message: `New ${t.priority.toLowerCase()} priority ticket ${ref} needs assignment.`, createdAt });
    }
  }

  // Notifications older than a day are marked as read.
  for (const n of notifications) {
    await buildAndInsert(Notification, { ...n, isRead: now - n.createdAt.getTime() > 24 * HOUR });
  }
  for (const [key, date] of Object.entries(lastAssigned)) {
    await User.updateOne({ _id: users[key]._id }, { $set: { lastAssignedAt: date } });
  }
  await Counter.updateOne({ _id: 'ticket' }, { $set: { seq: ticketNumber } }, { upsert: true });

  log(`Seeded ${USERS.length} users, ${CATEGORIES.length} categories, ${TICKETS.length} tickets, ${notifications.length} notifications.`);
  return { skipped: false };
}
