import { z } from 'zod';
import { PRIORITY_VALUES, STATUS_VALUES } from '../utils/constants.js';
import { csvEnum, objectId, pagination } from './common.js';

const title = z.string().trim().min(5, 'Subject must be at least 5 characters').max(150, 'Subject is too long');
const description = z
  .string()
  .trim()
  .min(10, 'Please describe the issue in at least 10 characters')
  .max(5000, 'Description is too long');

// Multipart form fields arrive as strings, so this schema only uses strings.
export const createTicketSchema = z
  .object({
    title,
    description,
    category: objectId,
    priority: z.enum(PRIORITY_VALUES).default('Medium'),
  })
  .strict();

export const updateTicketSchema = z
  .object({
    title: title.optional(),
    description: description.optional(),
    category: objectId.optional(),
    priority: z.enum(PRIORITY_VALUES).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'Nothing to update');

export const assignTicketSchema = z
  .union([
    z.object({ agentId: objectId }).strict(),
    z.object({ auto: z.literal(true) }).strict(),
  ])
  .describe('Provide agentId, or auto: true for workload-based assignment');

export const statusSchema = z.object({ status: z.enum(STATUS_VALUES) }).strict();

export const commentSchema = z
  .object({
    message: z.string().trim().min(1, 'Message cannot be empty').max(5000, 'Message is too long'),
    isInternal: z.boolean().optional().default(false),
  })
  .strict();

export const listTicketsQuery = z
  .object({
    ...pagination,
    search: z.string().trim().max(100).optional(),
    status: csvEnum(STATUS_VALUES).optional(),
    priority: csvEnum(PRIORITY_VALUES).optional(),
    category: objectId.optional(),
    assignedTo: z.union([objectId, z.enum(['me', 'unassigned'])]).optional(),
    scope: z.enum(['assigned', 'unassigned']).optional(),
    sla: z.enum(['breached', 'due_soon']).optional(),
    sort: z
      .enum(['newest', 'oldest', 'priority', 'deadline', 'updated'])
      .default('newest'),
  })
  .strict();

export const attachmentParams = z.object({ id: objectId, attachmentId: objectId });
