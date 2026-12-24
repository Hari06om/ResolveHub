import { TICKET_PREFIX } from './constants.js';

export const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const sameId = (a, b) => {
  if (!a || !b) return false;
  const left = a._id ?? a;
  const right = b._id ?? b;
  return String(left) === String(right);
};

export const HOUR_MS = 60 * 60 * 1000;
export const addHours = (date, hours) => new Date(new Date(date).getTime() + hours * HOUR_MS);

export const formatReference = (ticketNumber) => `${TICKET_PREFIX}${ticketNumber}`;

/** Accepts "RH-1042" or "1042" and returns 1042, otherwise null. */
export const parseReference = (value) => {
  const match = /^(?:rh-?)?(\d{1,9})$/i.exec(String(value).trim());
  return match ? Number(match[1]) : null;
};

export const paginate = ({ page = 1, limit = 10 }) => ({
  page,
  limit,
  skip: (page - 1) * limit,
});

export const pageMeta = ({ page, limit, total }) => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});

export const round = (value, digits = 1) => {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};
