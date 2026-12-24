import { z } from 'zod';
import { email, password, personName } from './common.js';

export const registerSchema = z
  .object({
    name: personName,
    email,
    password,
    department: z.string().trim().max(80).optional().default(''),
  })
  .strict();

export const loginSchema = z
  .object({
    email,
    password: z.string().min(1, 'Password is required').max(72),
  })
  .strict();

export const updateProfileSchema = z
  .object({
    name: personName.optional(),
    department: z.string().trim().max(80).optional(),
    isAvailable: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'Nothing to update');

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required').max(72),
    newPassword: password,
  })
  .strict()
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must differ from the current password',
    path: ['newPassword'],
  });
