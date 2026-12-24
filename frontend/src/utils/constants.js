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

/* Badge palette drawn from the reference: cream, sand, tan, olive, mint, sage, rust. */
export const STATUS_STYLES = {
  Open: 'bg-canvas text-ink ring-black/10',
  Assigned: 'bg-[#efe1f5] text-[#5b3b6e] ring-[#5b3b6e]/15',
  'In Progress': 'bg-[#e4ecf5] text-[#2f4a6b] ring-[#2f4a6b]/15',
  'On Hold': 'bg-[#fbeccd] text-[#7a4b0c] ring-[#7a4b0c]/15',
  Resolved: 'bg-mint text-olive ring-olive/20',
  Closed: 'bg-black/[0.06] text-ink/70 ring-black/10',
};

export const STATUS_DOT = {
  Open: 'bg-tan',
  Assigned: 'bg-[#8b6aa3]',
  'In Progress': 'bg-[#4b6d94]',
  'On Hold': 'bg-[#d99a3d]',
  Resolved: 'bg-olive',
  Closed: 'bg-ink/40',
};

export const PRIORITY_STYLES = {
  Critical: 'bg-[#fbe4d8] text-[#9a330a] ring-[#9a330a]/20',
  High: 'bg-[#fbeccd] text-[#7a4b0c] ring-[#7a4b0c]/15',
  Medium: 'bg-canvas text-ink ring-black/10',
  Low: 'bg-black/[0.05] text-ink/65 ring-black/10',
};

export const PRIORITY_DOT = {
  Critical: 'bg-danger',
  High: 'bg-[#d99a3d]',
  Medium: 'bg-olive',
  Low: 'bg-tan',
};

/** Chart colours aligned with the badge palette. */
export const STATUS_CHART_COLORS = {
  Open: '#bdac93',
  Assigned: '#8b6aa3',
  'In Progress': '#4b6d94',
  'On Hold': '#d99a3d',
  Resolved: '#5a694e',
  Closed: '#3d3d3d',
};

export const PRIORITY_CHART_COLORS = {
  Critical: '#c2410c',
  High: '#d99a3d',
  Medium: '#5a694e',
  Low: '#bdac93',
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
