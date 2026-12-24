export const ROLES = { EMPLOYEE: 'employee', AGENT: 'agent', ADMIN: 'admin' };

export const ROLE_LABELS = {
  employee: 'Employee',
  agent: 'Support Agent',
  admin: 'Administrator',
};

export const ROLE_HOME = {
  employee: '/employee/dashboard',
  agent: '/agent/queue',
  admin: '/admin/dashboard',
};

/** Where each role's ticket list lives (used by the global search). */
export const ROLE_TICKET_LIST = {
  employee: '/employee/tickets',
  agent: '/agent/tickets',
  admin: '/admin/tickets',
};

export const STATUSES = ['Open', 'Assigned', 'In Progress', 'On Hold', 'Resolved', 'Closed'];
export const ACTIVE_STATUSES = ['Open', 'Assigned', 'In Progress', 'On Hold'];
export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];

export const STATUS_STYLES = {
  Open: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  Assigned: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  'In Progress': 'bg-blue-50 text-blue-700 ring-blue-600/20',
  'On Hold': 'bg-amber-50 text-amber-800 ring-amber-600/25',
  Resolved: 'bg-green-50 text-green-700 ring-green-600/20',
  Closed: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

export const STATUS_DOT = {
  Open: 'bg-sky-500',
  Assigned: 'bg-violet-500',
  'In Progress': 'bg-blue-500',
  'On Hold': 'bg-amber-500',
  Resolved: 'bg-green-600',
  Closed: 'bg-slate-400',
};

export const PRIORITY_STYLES = {
  Critical: 'bg-red-50 text-red-700 ring-red-600/20',
  High: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  Medium: 'bg-blue-50 text-blue-700 ring-blue-600/15',
  Low: 'bg-slate-100 text-slate-600 ring-slate-500/15',
};

export const PRIORITY_DOT = {
  Critical: 'bg-red-600',
  High: 'bg-orange-500',
  Medium: 'bg-blue-500',
  Low: 'bg-slate-400',
};

/** Chart colours aligned with the badge palette. */
export const STATUS_CHART_COLORS = {
  Open: '#0ea5e9',
  Assigned: '#8b5cf6',
  'In Progress': '#2563eb',
  'On Hold': '#d97706',
  Resolved: '#16a34a',
  Closed: '#94a3b8',
};

export const PRIORITY_CHART_COLORS = {
  Critical: '#dc2626',
  High: '#f97316',
  Medium: '#3b82f6',
  Low: '#94a3b8',
};

/**
 * Mirrors the server's permitted transitions. Used only for UI hints; the API
 * remains the authority and rejects anything not allowed.
 */
export const STATUS_TRANSITIONS = {
  Open: ['In Progress', 'On Hold', 'Closed'],
  Assigned: ['In Progress', 'On Hold', 'Resolved'],
  'In Progress': ['On Hold', 'Resolved'],
  'On Hold': ['In Progress', 'Resolved'],
  Resolved: ['Closed', 'In Progress'],
  Closed: [],
};

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'priority', label: 'Highest priority' },
  { value: 'deadline', label: 'SLA deadline' },
  { value: 'updated', label: 'Recently updated' },
];

export const ATTACHMENT_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'application/pdf', 'text/plain'];
export const ATTACHMENT_MAX_MB = 5;
