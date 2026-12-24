import { z } from 'zod';
import { PRIORITIES } from '../../utils/constants.js';

/** Mirrors the API's ticket rules for instant feedback; the server re-validates. */
export const ticketSchema = z.object({
  title: z.string().trim().min(5, 'Subject must be at least 5 characters').max(150, 'Subject is too long'),
  description: z.string().trim().min(10, 'Please describe the issue in at least 10 characters').max(5000, 'Description is too long'),
  category: z.string().min(1, 'Select a category'),
  priority: z.enum(PRIORITIES),
});
