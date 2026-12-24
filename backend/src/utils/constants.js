export const ROLES = Object.freeze({
  EMPLOYEE: 'employee',
  AGENT: 'agent',
  ADMIN: 'admin',
});
export const ROLE_VALUES = Object.values(ROLES);

export const STATUS = Object.freeze({
  OPEN: 'Open',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  ON_HOLD: 'On Hold',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
});
export const STATUS_VALUES = Object.values(STATUS);

/** "Active" incidents count towards agent workload and SLA monitoring. */
export const ACTIVE_STATUSES = [STATUS.OPEN, STATUS.ASSIGNED, STATUS.IN_PROGRESS, STATUS.ON_HOLD];
export const DONE_STATUSES = [STATUS.RESOLVED, STATUS.CLOSED];

export const PRIORITY = Object.freeze({
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
});
export const PRIORITY_VALUES = Object.values(PRIORITY);

/**
 * Permitted status transitions. "Assigned" is reached only through the
 * assignment/claim endpoints, never through the status endpoint.
 */
export const STATUS_TRANSITIONS = Object.freeze({
  [STATUS.OPEN]: [STATUS.IN_PROGRESS, STATUS.ON_HOLD, STATUS.CLOSED],
  [STATUS.ASSIGNED]: [STATUS.IN_PROGRESS, STATUS.ON_HOLD, STATUS.RESOLVED],
  [STATUS.IN_PROGRESS]: [STATUS.ON_HOLD, STATUS.RESOLVED],
  [STATUS.ON_HOLD]: [STATUS.IN_PROGRESS, STATUS.RESOLVED],
  [STATUS.RESOLVED]: [STATUS.CLOSED, STATUS.IN_PROGRESS],
  [STATUS.CLOSED]: [],
});

/** Statuses that require an assigned agent. */
export const STATUSES_REQUIRING_ASSIGNEE = [STATUS.IN_PROGRESS, STATUS.ON_HOLD, STATUS.RESOLVED];

/** Default SLA targets in calendar hours (configurable in Settings). */
export const DEFAULT_SLA = Object.freeze({
  [PRIORITY.CRITICAL]: { responseHours: 0.5, resolutionHours: 2 },
  [PRIORITY.HIGH]: { responseHours: 1, resolutionHours: 4 },
  [PRIORITY.MEDIUM]: { responseHours: 2, resolutionHours: 8 },
  [PRIORITY.LOW]: { responseHours: 4, resolutionHours: 24 },
});

/** A running SLA clock is "due soon" once 75% of its window has elapsed. */
export const DUE_SOON_RATIO = 0.25;

export const ACTIVITY_ACTIONS = [
  'created',
  'assigned',
  'reassigned',
  'claimed',
  'status_changed',
  'priority_changed',
  'category_changed',
  'details_updated',
  'comment_added',
  'resolved',
  'reopened',
  'closed',
];

export const NOTIFICATION_TYPES = [
  'ticket_created',
  'ticket_assigned',
  'status_changed',
  'comment_added',
  'internal_note',
  'priority_changed',
];

export const TICKET_PREFIX = 'RH-';
