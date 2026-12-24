import { z } from 'zod';
import { PRIORITY_VALUES, ROLE_VALUES, STATUS_VALUES } from '../utils/constants.js';
import { email, objectId, pagination, password, personName, queryBoolean } from './common.js';

export const listUsersQuery = z
  .object({
    ...pagination,
    role: z.enum(ROLE_VALUES).optional(),
    search: z.string().trim().max(100).optional(),
    isActive: queryBoolean.optional(),
  })
  .strict();

export const createUserSchema = z
  .object({
    name: personName,
    email,
    password,
    role: z.enum(ROLE_VALUES),
    department: z.string().trim().max(80).optional().default(''),
  })
  .strict();

export const updateUserSchema = z
  .object({
    name: personName.optional(),
    department: z.string().trim().max(80).optional(),
    role: z.enum(ROLE_VALUES).optional(),
    isActive: z.boolean().optional(),
    isAvailable: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'Nothing to update');

export const categorySchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
    description: z.string().trim().max(300).optional().default(''),
    isActive: z.boolean().optional(),
  })
  .strict();

export const updateCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(60).optional(),
    description: z.string().trim().max(300).optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'Nothing to update');

export const listCategoriesQuery = z.object({ includeInactive: queryBoolean.optional() }).strict();

const slaTarget = z
  .object({
    responseHours: z.number().min(0.25, 'Minimum is 0.25 hours').max(720),
    resolutionHours: z.number().min(0.5, 'Minimum is 0.5 hours').max(2160),
  })
  .strict()
  .refine((t) => t.resolutionHours >= t.responseHours, {
    message: 'Resolution target must be at least the response target',
    path: ['resolutionHours'],
  });

export const updateSettingsSchema = z
  .object({
    sla: z.object(Object.fromEntries(PRIORITY_VALUES.map((p) => [p, slaTarget]))).strict().optional(),
    autoAssign: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'Nothing to update');

const isoDate = z.coerce.date().refine((d) => !Number.isNaN(d.getTime()), 'Invalid date');

export const reportQuery = z
  .object({
    from: isoDate.optional(),
    to: isoDate.optional(),
  })
  .strict();

export const slaQuery = z
  .object({
    ...pagination,
    limit: z.coerce.number().int().min(1).max(100).default(20),
    priority: z.enum(PRIORITY_VALUES).optional(),
    agent: z.union([objectId, z.literal('unassigned')]).optional(),
    state: z.enum(['breached', 'due_soon', 'on_track']).optional(),
    status: z.enum(STATUS_VALUES).optional(),
  })
  .strict();

export const roleParams = z.object({ role: z.enum(ROLE_VALUES) });

export const notificationsQuery = z
  .object({
    ...pagination,
    limit: z.coerce.number().int().min(1).max(50).default(20),
    unread: queryBoolean.optional(),
  })
  .strict();
